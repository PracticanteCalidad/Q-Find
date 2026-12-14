# Database

## Development — SQLite

SQLite requires zero configuration. It is used by default when `DATABASE_URL` is not set or points to a SQLite file.

```env
DATABASE_URL=sqlite:///db.sqlite3
```

## Production — Microsoft SQL Server

Install the production requirements which include `mssql-django`:

```bash
pip install -r requirements/production.txt
```

### Connection String

```env
DATABASE_URL=mssql://USER:PASSWORD@HOST:1433/DBNAME?driver=ODBC+Driver+18+for+SQL+Server&Encrypt=yes&TrustServerCertificate=no
```

### Prerequisites on the Server

```bash
# Install ODBC Driver 18
curl https://packages.microsoft.com/keys/microsoft.asc | apt-key add -
# Follow Microsoft docs for your distro
```

### SQL Server-Specific Settings

`config/settings/production.py` applies SQL Server OPTIONS automatically when the engine is `mssql`:

```python
if "mssql" in DATABASES["default"].get("ENGINE", ""):
    DATABASES["default"]["OPTIONS"] = {
        "driver": "ODBC Driver 18 for SQL Server",
        "extra_params": "Encrypt=yes;TrustServerCertificate=no",
    }
```

## Migrations

```bash
# Create migrations after model changes
make migrations

# Apply migrations
make migrate

# Show migration status
python manage.py showmigrations
```

## ORM Guidelines

- Use `select_related()` for ForeignKey/OneToOne traversals.
- Use `prefetch_related()` for ManyToMany or reverse FK traversals.
- Use `only()` / `defer()` for wide tables where you need only a few fields.
- Never use raw SQL unless absolutely unavoidable. If you must, use `cursor.execute()` with parameterized queries.
- Use `bulk_create()` and `bulk_update()` for batch operations.
- Annotate queries with `QuerySet.explain()` during development to catch index misses.

## Connection Pooling

Django manages connections at the WSGI/ASGI worker level (one connection per thread/process). For additional pooling (e.g., PgBouncer equivalent), use a proxy in front of SQL Server or configure `CONN_MAX_AGE` in `DATABASES`.
