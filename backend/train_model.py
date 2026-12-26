import os
import joblib
import numpy as np

from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


# ==========================================
# CONFIGURATION
# ==========================================

RANDOM_STATE = 42
TOTAL_RECORDS = 2000

MODEL_DIR = "model"
MODEL_PATH = os.path.join(MODEL_DIR, "examiq_model.pkl")


# ==========================================
# GENERATE SYNTHETIC DEMONSTRATION DATA
# ==========================================

def generate_demo_data(total_records):
    rng = np.random.default_rng(RANDOM_STATE)

    internal_exam = rng.uniform(0, 25, total_records)
    assignment = rng.uniform(0, 15, total_records)
    quiz = rng.uniform(0, 10, total_records)
    attendance = rng.uniform(50, 100, total_records)

    internal_total = (
        internal_exam + assignment + quiz
    )

    # Artificial formula for software testing only.
    # This is NOT based on real student performance.
    final_marks = (
        8
        + internal_total * 0.55
        + attendance * 0.12
        + rng.normal(0, 5, total_records)
    )

    final_marks = np.clip(final_marks, 0, 50)

    X = np.column_stack([
        internal_exam,
        assignment,
        quiz,
        attendance,
    ])

    y = final_marks

    return X, y


# ==========================================
# TRAIN MODEL
# ==========================================

def train_model():
    os.makedirs(MODEL_DIR, exist_ok=True)

    X, y = generate_demo_data(TOTAL_RECORDS)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=RANDOM_STATE,
    )

    model = RandomForestRegressor(
        n_estimators=150,
        max_depth=8,
        random_state=RANDOM_STATE,
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    mae = mean_absolute_error(y_test, predictions)
    rmse = np.sqrt(mean_squared_error(y_test, predictions))
    r2 = r2_score(y_test, predictions)

    joblib.dump(model, MODEL_PATH)

    print("\n================================")
    print("EXAMIQ DEMO MODEL TRAINED")
    print("================================")

    print(f"Training records: {len(X_train)}")
    print(f"Testing records: {len(X_test)}")

    print(f"Demo MAE: {mae:.2f}")
    print(f"Demo RMSE: {rmse:.2f}")
    print(f"Demo R2 score: {r2:.3f}")

    print("\nModel saved to:", MODEL_PATH)

    print(
        "\nIMPORTANT: These metrics measure performance "
        "on artificial data only. They do not represent "
        "real-world exam prediction accuracy."
    )


if __name__ == "__main__":
    train_model()