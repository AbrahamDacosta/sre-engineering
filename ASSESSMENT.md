# 📝 Instructions d'Évaluation Technique
## Poste : DevOps / Site Reliability Engineer (SFIA L3)

---

## Objectif

Transformer cette application basique en un **service production-ready** avec toute l'infrastructure DevOps/SRE nécessaire.

**Durée estimée :** 4-5 heures  
**Délai de soumission :** 3 jours

---

## Livrables Attendus

### 1. Conteneurisation (Obligatoire)

#### **A. Dockerfile**

Créer un `Dockerfile` optimisé qui :
```dockerfile
# Attendu :
- Multi-stage build (builder + runtime)
- Image finale < 200MB
- Utilisateur non-root
- Sécurité (pas de vulnérabilités critiques)
- Layer caching optimisé
- Health checks intégrés
- Labels appropriés (version, maintainer, etc.)
```

#### **B. Docker Compose (Obligatoire)**

Créer un `docker-compose.yml` pour l'environnement de développement local avec **TOUS les services nécessaires**.

**Services à inclure :**
```yaml
services:
  # 1. Application principale
  app:
    # Votre application Node.js
    # - Build depuis le Dockerfile
    # - Variables d'environnement
    # - Health checks
    # - Restart policy
    # - Dépendances (depends_on)
  
  # 2. Base de données PostgreSQL
  postgres:
    # - Version stable (PostgreSQL 15+)
    # - Volume persistant
    # - Variables d'environnement sécurisées
    # - Health checks
    # - Configuration personnalisée si besoin
  
  # 3. Cache Redis
  redis:
    # - Version stable (Redis 7+)
    # - Volume persistant
    # - Configuration sécurisée
    # - Health checks
  
  # 4. Prometheus (Monitoring)
  prometheus:
    # - Configuration pour scraper l'app
    # - Volume pour les données
    # - Règles d'alerting
  
  # 5. Grafana (Visualisation)
  grafana:
    # - Dashboards pré-configurés
    # - Source de données Prometheus
    # - Volume pour les dashboards
  
  # 6. Nginx (Reverse Proxy - BONUS)
  nginx:
    # - Reverse proxy vers l'app
    # - Configuration SSL/TLS (self-signed OK)
    # - Load balancing si multiple replicas app
```


### **Exigences Docker Compose :**
```yaml
 Networks:
  - Réseau frontend (nginx ↔ app)
  - Réseau backend (app ↔ postgres/redis)
  - Réseau monitoring (prometheus ↔ app/grafana)

 Volumes:
  - Volumes nommés pour données persistantes

 Health Checks:
  - Tous les services doivent avoir des health checks

 Environment:
  - Variables d'environnement dans .env (non versionné)
  - Fichier .env.example avec placeholders
  - Pas de secrets en dur

 Restart Policies:
  - Policies appropriées par service
  - Gestion des dépendances (depends_on + healthchecks)

 Resource Limits:
  - CPU et mémoire limits/reservations
  - Éviter l'over-consumption
```

#### **Fichiers attendus pour Docker Compose :**
- `compose.yml` - Configuration principale
- `compose.override.yml` - Overrides pour développement (optionnel)
- `compose.prod.yml` - Configuration production-like (bonus)
- `.env.example` - Template des variables d'environnement
- `prometheus/prometheus.yml` - Configuration Prometheus
- `prometheus/alerts.yml` - Règles d'alerting
- `grafana/dashboards/` - Dashboards JSON
- `nginx/nginx.conf` - Configuration Nginx (si inclus)


### 2. Amélioration du Code Application (Obligatoire)
Le candidat doit **modifier le code source** pour l'intégrer correctement avec les services PostgreSQL / Redis et Prometheus.  

**A. Ajouter l'endpoint `/metrics` pour Prometheus**

Instrumenter l'application avec des métriques :
- `http_requests_total` (counter par route, méthode, status)
- `http_request_duration_seconds` (histogram)
- `http_requests_in_progress` (gauge)
- Métriques custom business (ex: `products_created_total`)

**B. Améliorer le Health Check**
```javascript
GET /health
{
  "status": "healthy",  // ou "unhealthy"
  "checks": {
    "database": {
      "status": "ok",
      "responseTime": "12ms"
    },
    "cache": {
      "status": "ok",
      "responseTime": "5ms"
    },
    "memory": {
      "status": "ok",
      "usage": "45%"
    }
  },
  "timestamp": "2025-11-04T10:00:00Z",
  "uptime": 3600
}
```

**C. Logging Structuré**

Remplacer les `console.log` par des logs structurés JSON :
```json
{
  "timestamp": "2025-11-04T10:00:00Z",
  "level": "info",
  "message": "Request received",
  "method": "GET",
  "path": "/api/products",
  "ip": "192.168.1.1",
  "duration": 45,
  "statusCode": 200,
  "correlationId": "abc-123"
}
```

**D. Graceful Shutdown Complet**

- Gérer `SIGTERM` et `SIGINT` proprement
- Arrêter d'accepter de nouvelles connexions
- Terminer les requêtes en cours (timeout 30s)
- Fermer les connexions DB/cache
- Logger les étapes de shutdown

### 3. CI/CD GitLab (Obligatoire)

Créer `.gitlab-ci.yml` avec stages, le deployment simulera un deployment sous kubernetes depuis gitlab  :
```yaml
stages:
  - test
  - build
  - security
  - deploy-staging
  - deploy-production

# Stage TEST :
- Linter (eslint)
- Tests unitaires
- Tests d'intégration

# Stage BUILD :
- Build Docker image
- Tag avec commit SHA + version
- Push vers registry

# Stage SECURITY :
- Scan de vulnérabilités (Trivy)
- SAST basique
- Fail si vulnérabilités critiques

# Stage DEPLOY-STAGING :
- Deploy automatique vers staging
- Validation health checks

# Stage DEPLOY-PRODUCTION :
- Déploiement manuel (bouton)

```


### 4.  Observabilité (Obligatoire)

**Prometheus :** (`monitoring/`)
- `servicemonitor.yaml` - ServiceMonitor pour scraping
- `prometheusrule.yaml` - Règles d'alerting :
  - Taux d'erreur > 5% pendant 5min
  - Latence p95 > 500ms
  - Pods non-ready
  - Memory usage > 80%

**Grafana Dashboard :**
- Fournir JSON du dashboard OU description détaillée

**Logging :**
- Configuration FluentBit/Fluentd
- Parsing des logs JSON (en Bonus)
- Forwarding vers Loki (en Bonus)

### 5. Documentation Opérationnelle (Obligatoire)

**RUNBOOK.md :**
```markdown
# Sections attendues :
1. Vue d'ensemble du service
2. Architecture (diagramme)
3. Procédure de déploiement
4. Troubleshooting commun 
5. Procédure de rollback
6. Commandes utiles (kubectl, logs)
7. Contacts et escalade  
```

**DEPLOYMENT_CHECKLIST.md :**
- Pre-deployment checks
- Deployment steps
- Post-deployment validation


**INCIDENT_TEMPLATE.md :**
- Template de déclaration incident
- Étapes d'investigation
- Communication stakeholders
- Structure RCA

**SECURITY.md :**
- Gestion des secrets (principe)
- Scan de vulnérabilités

---

## 📤 Format de Soumission
```
votre-repo/
├── app/
│   ├── app.js (modifié avec métriques, logs structurés)
│   ├── Dockerfile
│   └── package.json
├── k8s/
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── configmap.yaml
│   ├── secret.yaml
│   ├── hpa.yaml
│   ├── pdb.yaml
│   ├── networkpolicy.yaml
│   └── ...
├── monitoring/
│   ├── servicemonitor.yaml
│   ├── prometheusrule.yaml
│   ├── grafana-dashboard.json
│   └── logging-config.yaml
├── .gitlab-ci.yml
├── README.md (architecture, how-to deploy)
├── RUNBOOK.md
├── DEPLOYMENT_CHECKLIST.md
├── INCIDENT_TEMPLATE.md
├── SECURITY.md

```

**Envoyez :**
- Lien GitHub/GitLab public
- À : [recrutement@box.africa] avec pour objet [HR][DEVOPS] Test - Nom Prénom

---