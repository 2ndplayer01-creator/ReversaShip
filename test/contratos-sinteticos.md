# Casos fictícios do teste de compatibilidade

```json
{
  "version": 1,
  "project": "catalogo",
  "environments": {
    "homologacao": {
      "host": "deploy@containers.invalid",
      "folder": "/srv/containers",
      "adapter": "compose-v1",
      "steps": {
        "test": "compose",
        "preflight": "ssh",
        "backup": "recipe",
        "restore": "recipe",
        "activate": "recipe",
        "verify": "recipe",
        "rollback": "recipe"
      }
    }
  }
}
```

```json
{
  "version": 1,
  "project": "site",
  "environments": {
    "producao": {
      "host": "deploy@manual.invalid",
      "folder": "/srv/site",
      "steps": {
        "test": "manual",
        "preflight": "ssh",
        "backup": "manual",
        "restore": "manual",
        "activate": "manual",
        "verify": "manual",
        "rollback": "manual"
      }
    }
  }
}
```
