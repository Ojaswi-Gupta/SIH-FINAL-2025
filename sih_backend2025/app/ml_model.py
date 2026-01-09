# app/ml_model.py
import pandas as pd
import numpy as np
from fastapi import HTTPException
import os

# Header
header = ['State_Name', 'District_Name', 'Season', 'Crop']

# === Classes ===
class Question:
    def __init__(self, column, value):
        self.column = column
        self.value = value

    def match(self, example):
        return example[self.column] == self.value

class Leaf:
    def __init__(self, Data):
        self.predictions = class_counts(Data)

class Decision_Node:
    def __init__(self, question, true_branch, false_branch):
        self.question = question
        self.true_branch = true_branch
        self.false_branch = false_branch

# === Helper functions ===
def class_counts(Data):
    counts = {}
    for row in Data:
        label = row[-1]
        if label not in counts:
            counts[label] = 0
        counts[label] += 1
    return counts

def print_leaf(counts):
    total = sum(counts.values()) * 1.0
    probs = {}
    for lbl in counts.keys():
        probs[lbl] = str(int(counts[lbl] / total * 100)) + "%"
    return probs

def classify(row, node):
    if isinstance(node, Leaf):
        return node.predictions
    if node.question.match(row):
        return classify(row, node.true_branch)
    else:
        return classify(row, node.false_branch)

def unique_vals(Data, col):
    return set([row[col] for row in Data])

def partition(Data, question):
    true_rows, false_rows = [], []
    for row in Data:
        if question.match(row):
            true_rows.append(row)
        else:
            false_rows.append(row)
    return true_rows, false_rows

def gini(Data):
    counts = class_counts(Data)
    impurity = 1
    for lbl in counts:
        prob_of_lbl = counts[lbl] / float(len(Data))
        impurity -= prob_of_lbl ** 2
    return impurity

def info_gain(left, right, current_uncertainty):
    p = float(len(left)) / (len(left) + len(right))
    return current_uncertainty - p * gini(left) - (1 - p) * gini(right)

def find_best_split(Data):
    best_gain = 0
    best_question = None
    current_uncertainty = gini(Data)
    n_features = len(Data[0]) - 1

    for col in range(n_features):
        values = unique_vals(Data, col)
        for val in values:
            question = Question(col, val)
            true_rows, false_rows = partition(Data, question)
            if len(true_rows) == 0 or len(false_rows) == 0:
                continue
            gain = info_gain(true_rows, false_rows, current_uncertainty)
            if gain > best_gain:
                best_gain, best_question = gain, question

    return best_gain, best_question

def build_tree(Data):
    gain, question = find_best_split(Data)
    if gain == 0:
        return Leaf(Data)

    true_rows, false_rows = partition(Data, question)
    true_branch = build_tree(true_rows)
    false_branch = build_tree(false_rows)
    return Decision_Node(question, true_branch, false_branch)

# === Train/load model ===
def train_model(csv_path="models/crop_prediction/preprocessed2.csv"):
    if not os.path.exists(csv_path):
        raise HTTPException(status_code=500, detail=f"{csv_path} not found")

    data = pd.read_csv(csv_path)
    data['Season'] = data['Season'].str.rstrip()
    data = data.drop(columns=['Unnamed: 0'], errors='ignore')

    training_data = list(np.array(data))
    model = build_tree(training_data)
    return model
