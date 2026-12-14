# Deployment

Deployment targets Kubernetes exclusively. The `k8s/` directory contains a Kustomize-based manifest set with overlays for staging and production.

---

## Directory Layout

```
k8s/
├── base/                        # Common resources (all environments)
│   ├── kustomization.yaml
│   ├── namespace.yaml
│   ├── serviceaccount.yaml
│   ├── configmap.yaml           # Non-sensitive env vars
│   ├── secret.yaml              # Template — replace with real secrets provider
│   ├── deployment.yaml
│   ├── service.yaml             # ClusterIP
│   ├── ingress.yaml             # nginx-ingress + cert-manager
│   ├── hpa.yaml                 # Horizontal Pod Autoscaler
│   └── pdb.yaml                 # Pod Disruption Budget (minAvailable: 1)
└── overlays/
    ├── staging/
    │   ├── kustomization.yaml   # 1 replica, staging hostname, DEBUG logging
    │   └── patches/
    │       ├── deployment-replicas.yaml
    │       └── ingress-host.yaml
    └── production/
        ├── kustomization.yaml   # 3+ replicas, production HPA limits
        └── patches/
            ├── deployment-production.yaml
            ├── hpa-production.yaml
            └── ingress-host.yaml
```

---

## Prerequisites

| Tool | Purpose |
|------|---------|
| `kubectl` | Apply manifests |
| `kustomize` v5+ | Build overlays |
| Container registry | Store the Docker image |
| `cert-manager` | TLS via Let's Encrypt (or your CA) |
| `nginx-ingress-controller` | Ingress class `nginx` |

---

## Build & Push the Image

```bash
# Build
docker build -t myregistry.example.com/enterprise-django-backend:$(git rev-parse --short HEAD) .

# Push
docker push myregistry.example.com/enterprise-django-backend:<TAG>
```

---

## Deploy to Staging

```bash
cd k8s/overlays/staging

# Point to the new image tag
kustomize edit set image enterprise-django-backend=myregistry.example.com/enterprise-django-backend:<TAG>

# Preview the rendered manifests
kustomize build . | less

# Apply
kustomize build . | kubectl apply -f -

# Watch rollout
kubectl rollout status deployment/staging-django-backend -n django-backend-staging
```

---

## Deploy to Production

```bash
cd k8s/overlays/production

kustomize edit set image enterprise-django-backend=myregistry.example.com/enterprise-django-backend:<TAG>

kustomize build . | kubectl apply -f -

kubectl rollout status deployment/django-backend -n django-backend
```

---

## Secrets Management

**Never commit real secrets.** The `k8s/base/secret.yaml` contains base64-encoded placeholders. Replace it with one of:

### Option A — Sealed Secrets (GitOps-friendly)

```bash
kubeseal --format yaml < secret-plain.yaml > k8s/base/secret.yaml
```
Sealed Secrets are safe to commit; only the in-cluster controller can decrypt them.

### Option B — External Secrets Operator

```yaml
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: django-backend-secrets
spec:
  refreshInterval: 1h
  secretStoreRef:
    name: azure-keyvault      # or aws-ssm, gcp-sm, vault
    kind: ClusterSecretStore
  target:
    name: django-backend-secrets
  data:
    - secretKey: SECRET_KEY
      remoteRef:
        key: django/secret-key
```

### Option C — Vault Agent Injector

Annotate the pod spec and Vault injects secrets as env vars or files at startup.

---

## Environment Variables

Non-sensitive variables live in `k8s/base/configmap.yaml`. Sensitive values go in `secret.yaml` (or your secrets provider). The deployment mounts both via `envFrom`.

To add a new variable:

1. If non-sensitive → add to `configmap.yaml`.
2. If sensitive → add to `secret.yaml` (base64-encoded) or your ESO `ExternalSecret`.

---

## Scaling

The `HorizontalPodAutoscaler` scales automatically on CPU (≥70%) and memory (≥80%).

Manual override:

```bash
kubectl scale deployment django-backend --replicas=5 -n django-backend
```

---

## Database Migrations

Migrations run automatically in an **init container** before the main container starts. This guarantees migrations complete before any replica begins serving traffic.

If a migration needs to run independently (e.g., a long-running backfill):

```bash
kubectl run migrate-job \
  --image=myregistry.example.com/enterprise-django-backend:<TAG> \
  --restart=Never \
  --env-file=<(kubectl get secret django-backend-secrets -n django-backend -o go-template='...') \
  -- python manage.py migrate
```

Or use a Kubernetes `Job` manifest for reproducibility.

---

## Rollback

```bash
# View history
kubectl rollout history deployment/django-backend -n django-backend

# Roll back to previous revision
kubectl rollout undo deployment/django-backend -n django-backend

# Roll back to a specific revision
kubectl rollout undo deployment/django-backend --to-revision=3 -n django-backend
```

---

## Monitoring

Prometheus scrapes `/metrics` (exposed by `django-prometheus`). Add a `ServiceMonitor` if using the Prometheus Operator:

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: django-backend
  namespace: django-backend
spec:
  selector:
    matchLabels:
      app.kubernetes.io/name: django-backend
  endpoints:
    - port: http
      path: /metrics
      interval: 15s
```

---

## gunicorn Tuning

The Dockerfile starts gunicorn with sensible defaults. Tune via environment variables if needed:

```yaml
env:
  - name: GUNICORN_WORKERS
    value: "4"
  - name: GUNICORN_THREADS
    value: "2"
```

Or override the `CMD` in the deployment's container spec.
