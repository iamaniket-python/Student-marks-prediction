# Student Marks Prediction System

Django REST + React app that estimates student marks with scikit-learn.
The model is trained on **synthetic data**; predictions are not real exam results.

## Backend
    pip install -r backend/requirements.txt
    cd backend
    python -m ml.src.dataset
    python -m ml.src.evaluate 1.0.0
    python manage.py migrate
    python manage.py runserver

## Frontend
    cd frontend
    npm install
    npm run dev