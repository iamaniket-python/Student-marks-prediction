# 🎓 Student Marks Prediction System

A full-stack machine learning project that estimates a student's final exam marks (0–100) from study habits and academic history.

> **Note:** The model is trained on **synthetic data**. Its scores do not show real-world performance, and predictions are not exam results.

## Features
- Marks prediction with a performance category
- Student records with add, search, update and delete
- Prediction history, dashboard and analytics
- JWT authentication, per-user data access and rate limiting
- Model versioning and experiment tracking with MLflow

## Tech Stack
| Layer | Tools |
|---|---|
| ML | Python, NumPy, Pandas, Matplotlib, Seaborn, scikit-learn, Joblib, MLflow |
| Backend | Django, Django REST Framework, PostgreSQL (Neon), Simple JWT |
| Frontend | React, Vite, Tailwind CSS, Axios, React Router, Recharts |

## ML Pipeline
1. **Data:** 2,020 synthetic rows, including duplicates, missing values and outliers
2. **EDA:** summary statistics, IQR outlier check and correlation heatmap
3. **Preprocessing:** duplicate removal, train-test split, median imputation and scaling
4. **Training:** 5-fold cross-validation with grid search
5. **Evaluation:** best model by CV RMSE, then checked on the test set
6. **Saving:** full pipeline stored as a versioned Joblib artifact

Preprocessing is fitted only on training data to prevent data leakage.

## Features Used
Study hours, attendance, previous marks, assignment completion, sleep hours, extracurricular activity and study consistency.

## Results

### Cross-validation
| Model | MAE | RMSE | R² |
|---|---|---|---|
| **Gradient Boosting** | 4.380 | 5.495 | 0.685 |
| Random Forest | 4.530 | 5.687 | 0.662 |
| Linear Regression (baseline) | 4.463 | 5.717 | 0.659 |

### Test set (Gradient Boosting)
| MAE | MSE | RMSE | R² |
|---|---|---|---|
| 4.192 | 27.435 | 5.238 | 0.696 |

## Setup

Create a `.env` file in the project root (see `.env.example`):

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
DJANGO_SECRET_KEY=change-me
DJANGO_DEBUG=True
```

### Backend and model
```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r backend/requirements.txt
cd backend
python -m ml.src.dataset
python -m ml.src.eda
python -m ml.src.track
python -m ml.src.evaluate 1.0.0
python manage.py migrate
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## API
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register/` | Register |
| POST | `/api/auth/login/` | Get JWT tokens |
| GET, POST | `/api/students/` | List or add students |
| POST | `/api/predictions/predict/` | Predict marks |
| GET | `/api/predictions/history/` | Prediction history |
| GET | `/api/analytics/dashboard/` | Dashboard statistics |
| GET | `/api/analytics/model-metrics/` | Model details |

API docs: `http://localhost:8000/api/docs/`

## Tests
```bash
cd backend
python -m pytest
python manage.py test core --settings=config.test_settings

cd ../frontend
npx vitest run
```

## Future Improvements
- Train and validate on real, consented student data
- Enter actual marks to track prediction accuracy
- Add Docker setup

## Author
**Aniket Shrivastava** · [GitHub](https://github.com/iamaniket-python)