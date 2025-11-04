# SRE Assessment Application

## Description

API REST simple simulant un service e-commerce basique. Cette application est utilisée pour évaluer les compétences DevOps/SRE.

## Lancer l'Application Localement

### Prérequis
- Node.js 18+ 
- npm ou yarn

### Installation et Démarrage
```bash
# Installer les dépendances
npm install

# Lancer l'application
npm start

# Ou en mode développement avec auto-reload
npm run dev
```

L'application démarre sur **http://localhost:3000**

## 🔌 Endpoints Disponibles

### API Produits
- `GET /api/products` - Liste des produits
- `POST /api/products` - Créer un produit
```json
  {
    "name": "Product Name",
    "price": 99.99,
    "stock": 10
  }
```

### API Commandes
- `GET /api/orders/:id` - Détails d'une commande

### Health & Monitoring
- `GET /health` - Health check basique
- `GET /ready` - Readiness check
- `GET /stats` - Statistiques basiques (à remplacer par Prometheus)

## Configuration

Variables d'environnement disponibles :

| Variable | Description | Défaut |
|----------|-------------|--------|
| `PORT` | Port d'écoute | 3000 |
| `NODE_ENV` | Environnement | development |
| `LOG_LEVEL` | Niveau de logs | info |
| `DATABASE_URL` | URL base de données | postgresql://localhost:5432/mydb |
| `REDIS_URL` | URL cache Redis | redis://localhost:6379 |

## Comportement de l'Application

### Simulation de Pannes
L'application simule des pannes aléatoires :
- **10% de chance** toutes les 30 secondes que la "base de données" se déconnecte
- Durée de la panne : **5 secondes**
- Pendant la panne, les requêtes retournent **503 Service Unavailable**

### Latence Variable
- Chaque requête a une latence aléatoire entre **0-200ms**
- Permet de tester le monitoring de performance

## ⚠️ Ce qui MANQUE Volontairement

Cette application est **intentionnellement incomplète** pour l'évaluation technique :

### Infrastructure DevOps
- ❌ **Pas de Dockerfile**
- ❌ **Pas de manifests Kubernetes**
- ❌ **Pas de pipeline CI/CD**

### Observabilité
- ❌ **Pas d'endpoint `/metrics` Prometheus**
- ❌ **Pas de logging structuré (JSON)**
- ❌ **Pas de tracing distribué**
- ❌ **Health check trop basique**

### Sécurité
- ❌ **Pas de gestion des secrets**


## 🎓 Votre Mission

**C'EST VOTRE TRAVAIL D'AJOUTER TOUT CELA !**

Consultez le fichier `ASSESSMENT.md` pour les instructions complètes de l'évaluation.  
**Bonus**: Si vous ajouter les éléments manquants ci-dessous cela  sera un bon point pour vous.  

### Infrastructure DevOps
- ❌ **Pas de configuration Terraform/Ansible**

### Qualité Code
- ❌ **Pas de tests automatisés**
- ❌ **Graceful shutdown incomplet**
- ❌ **Pas de gestion avancée des erreurs**

### Sécurité
- ❌ **Pas de rate limiting**
- ❌ **Pas d'authentification**
- ❌ **Pas de validation avancée des inputs**

## 📞 Support

Pour toute question durant l'évaluation : [recrutement-tech@company.com]

---

**Bonne chance ! **