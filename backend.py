import pandas as pd

true_df = pd.read_csv("True.csv")
fake_df = pd.read_csv("Fake.csv")

# combine title + text
true_df["content"] = true_df["title"] + " " + true_df["text"]
fake_df["content"] = fake_df["title"] + " " + fake_df["text"]

# keep subject also
true_df = true_df[["content", "subject"]]
fake_df = fake_df[["content", "subject"]]

# add label column
true_df["label"] = "true"
fake_df["label"] = "false"

# combine both
data = pd.concat([true_df, fake_df], axis=0)

# shuffle
data = data.sample(frac=1, random_state=42).reset_index(drop=True)

data["label"]=data["label"].map({"false":0,"true":1})
y=data["label"]
X=data["content"]
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)
X_train = X_train.fillna("")
X_test = X_test.fillna("")
from sklearn.feature_extraction.text import TfidfVectorizer

vectorizer = TfidfVectorizer(stop_words="english")

X_train_vec = vectorizer.fit_transform(X_train)
X_test_vec = vectorizer.transform(X_test)
from sklearn.naive_bayes import MultinomialNB

model = MultinomialNB(alpha=0.1)
model.fit(X_train_vec, y_train)
y_pred = model.predict(X_test_vec)
y_prob = model.predict_proba(X_test_vec)[:, 1]
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

print("Accuracy:", accuracy_score(y_test, y_pred))
print(confusion_matrix(y_test, y_pred))
print(classification_report(y_test, y_pred))
