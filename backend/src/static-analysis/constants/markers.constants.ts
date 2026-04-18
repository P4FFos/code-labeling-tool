import { Marker } from '../interface/markers.interface';

// AI generated list of constants (OpenAI ChatGPT-5.3) 
// https://chatgpt.com/share/69c7cbb3-3ce4-838d-ad98-d809907eaeb0
export const MARKERS: Marker[] = [
  // imports
  {
    id: 'import-sklearn',
    marker: 'import sklearn',
    context: 'ml_import',
  },
  {
    id: 'import-torch',
    marker: 'import torch',
    context: 'ml_import',
  },
  {
    id: 'import-tensorflow',
    marker: 'import tensorflow',
    context: 'ml_import',
  },
  {
    id: 'import-keras',
    marker: 'import keras',
    context: 'ml_import',
  },
  {
    id: 'import-xgboost',
    marker: 'import xgboost',
    context: 'ml_import',
  },
  {
    id: 'import-lightgbm',
    marker: 'import lightgbm',
    context: 'ml_import',
  },

  // model training
  {
    id: 'model-fit-call',
    marker: 'fit(',
    context: 'model_training',
  },
  {
    id: 'model-fit-transform-call',
    marker: 'fit_transform(',
    context: 'model_training',
  },
  {
    id: 'model-train-call',
    marker: 'train(',
    context: 'model_training',
  },
  {
    id: 'torch-backward-call',
    marker: 'backward(',
    context: 'model_training',
  },
  {
    id: 'optimizer-step-call',
    marker: 'optimizer.step(',
    context: 'model_training',
  },
  {
    id: 'loss-call',
    marker: 'loss(',
    context: 'model_training',
  },

  // inference
  {
    id: 'model-predict-call',
    marker: 'predict(',
    context: 'model_inference',
  },
  {
    id: 'predict-proba-call',
    marker: 'predict_proba(',
    context: 'model_inference',
  },
  {
    id: 'torch-eval-call',
    marker: '.eval(',
    context: 'model_inference',
  },
  {
    id: 'no-grad-context',
    marker: 'torch.no_grad(',
    context: 'model_inference',
  },

  // data loading
  {
    id: 'pandas-read-csv',
    marker: 'read_csv(',
    context: 'data_loading',
  },
  {
    id: 'pandas-read-excel',
    marker: 'read_excel(',
    context: 'data_loading',
  },
  {
    id: 'numpy-load',
    marker: 'np.load(',
    context: 'data_loading',
  },
  {
    id: 'dataset-loader',
    marker: 'DataLoader(',
    context: 'data_loading',
  },
  {
    id: 'train-test-split',
    marker: 'train_test_split(',
    context: 'data_loading',
  },

  // preprocessing
  {
    id: 'scaler-fit',
    marker: 'StandardScaler(',
    context: 'data_preprocessing',
  },
  {
    id: 'minmax-scaler',
    marker: 'MinMaxScaler(',
    context: 'data_preprocessing',
  },
  {
    id: 'label-encoder',
    marker: 'LabelEncoder(',
    context: 'data_preprocessing',
  },
  {
    id: 'onehot-encoder',
    marker: 'OneHotEncoder(',
    context: 'data_preprocessing',
  },
  {
    id: 'pipeline',
    marker: 'Pipeline(',
    context: 'data_preprocessing',
  },

  // evaluation
  {
    id: 'accuracy-score',
    marker: 'accuracy_score(',
    context: 'model_evaluation',
  },
  {
    id: 'classification-report',
    marker: 'classification_report(',
    context: 'model_evaluation',
  },
  {
    id: 'confusion-matrix',
    marker: 'confusion_matrix(',
    context: 'model_evaluation',
  },
  {
    id: 'roc-auc',
    marker: 'roc_auc_score(',
    context: 'model_evaluation',
  },
  {
    id: 'model-score',
    marker: 'score(',
    context: 'model_evaluation',
  },

  // model definition
  {
    id: 'sklearn-model-init',
    marker: 'Classifier(',
    context: 'model_definition',
  },
  {
    id: 'regressor-init',
    marker: 'Regressor(',
    context: 'model_definition',
  },
  {
    id: 'torch-nn-module',
    marker: 'nn.Module',
    context: 'model_definition',
  },
  {
    id: 'keras-sequential',
    marker: 'Sequential(',
    context: 'model_definition',
  },

  // feature engineering
  {
    id: 'feature-selection',
    marker: 'SelectKBest(',
    context: 'feature_engineering',
  },
  {
    id: 'pca',
    marker: 'PCA(',
    context: 'feature_engineering',
  },
  {
    id: 'feature-union',
    marker: 'FeatureUnion(',
    context: 'feature_engineering',
  },

  // saving/loading models
  {
    id: 'joblib-dump',
    marker: 'joblib.dump(',
    context: 'model_persistence',
  },
  {
    id: 'joblib-load',
    marker: 'joblib.load(',
    context: 'model_persistence',
  },
  {
    id: 'torch-save',
    marker: 'torch.save(',
    context: 'model_persistence',
  },
  {
    id: 'torch-load',
    marker: 'torch.load(',
    context: 'model_persistence',
  },
  {
    id: 'pickle-dump',
    marker: 'pickle.dump(',
    context: 'model_persistence',
  },
  {
    id: 'pickle-load',
    marker: 'pickle.load(',
    context: 'model_persistence',
  },
]
