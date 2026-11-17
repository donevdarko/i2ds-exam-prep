/* Lecture 4: Supervised learning I, regression */
window.VNP_DATA = window.VNP_DATA || {};
window.VNP_DATA.l4 = {
  sections: [
    { id: 's1', title: 'Learning from data and the regression problem' },
    { id: 's2', title: 'The k-nearest-neighbour method' },
    { id: 's3', title: 'Error evaluation and model fit' },
    { id: 's4', title: 'Linear regression and its estimation' },
    { id: 's5', title: 'Polynomial regression and overfitting' },
    { id: 's6', title: 'Regularisation' },
    { id: 's7', title: 'A regression analysis in practice' },
    { id: 's8', title: 'Summary and exam checklist' }
  ],

  questions: [
    /* ---------------- s1 ---------------- */
    { id: 'l4-q01', section: 's1', type: 'mc', difficulty: 1,
      q: String.raw`Which three components describe every learning algorithm in this lecture?`,
      options: [String.raw`Representation, evaluation, optimisation`, String.raw`Training, validation, testing`, String.raw`Bias, variance, noise`, String.raw`Response, predictor, residual`],
      answer: 0,
      explain: String.raw`A learning algorithm = the family of models searched (representation) + the score that ranks them (evaluation) + the search for the best one (optimisation). The other triples are real concepts (data splits, error decomposition, vocabulary) but not this framing.` },

    { id: 'l4-q02', section: 's1', type: 'match', difficulty: 1,
      q: String.raw`Match each term to its meaning in the Advertising example.`,
      pairs: [[String.raw`Response \(y\)`, 'Sales, in thousand units'], [String.raw`Predictor \(x\)`, 'TV budget, in thousand dollars'], [String.raw`Residual \(e\)`, 'Actual sales minus predicted sales'], [String.raw`Hyperparameter`, 'k in kNN or lambda in ridge'], [String.raw`Coefficient \(\beta\)`, 'A slope learned from the data']],
      explain: String.raw`The response is what we predict, predictors are the inputs, the residual is \(y-\hat y\), a hyperparameter is chosen by us before fitting, a coefficient is learned by fitting.` },

    { id: 'l4-q03', section: 's1', type: 'num', difficulty: 1,
      q: String.raw`A market has actual sales \(y=13.00\) and the model predicts \(\hat y=11.79\). What is the residual \(e=y-\hat y\) (two decimals)?`,
      answer: 1.21, tol: 0.005,
      explain: String.raw`\(e = 13.00-11.79 = 1.21\): actual minus predicted. Positive means the model under-predicted.` },

    { id: 'l4-q04', section: 's1', type: 'tf', difficulty: 2,
      q: String.raw`A radio coefficient of 0.189 in a fitted regression proves that spending 1,000 dollars more on radio causes 189 more units to be sold.`,
      answer: false,
      explain: String.raw`A coefficient is a conditional association under the specified model (other predictors held fixed). It does not by itself identify a causal effect.` },

    { id: 'l4-q05', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`Which task is <em>estimation</em> (inference) rather than prediction?`,
      options: [String.raw`Quantifying how much sales change per extra 1,000 dollars of radio, with uncertainty`, String.raw`Forecasting sales for next quarter's planned budgets`, String.raw`Choosing k for a kNN model by validation RMSE`, String.raw`Reporting the test RMSE of a fitted model`],
      answer: 0,
      explain: String.raw`Estimation targets model parameters and their uncertainty. The other three are about accuracy of predicted values on unseen data (prediction) or about tuning and evaluation.` },

    { id: 'l4-q06', section: 's1', type: 'multi', difficulty: 2,
      q: String.raw`Which of these are <em>hyperparameters</em> (chosen by us before fitting)?`,
      options: [String.raw`The k in kNN`, String.raw`The penalty strength \(\lambda\)`, String.raw`The slope \(\beta_1\) of the TV line`, String.raw`The degree of a polynomial regression`],
      answer: [0, 1, 3],
      explain: String.raw`k, \(\lambda\) and the polynomial degree control the fitting procedure and are set by us (tuned on validation data). The slope is a coefficient learned from the data.` },

    { id: 'l4-q07', section: 's1', type: 'fill', difficulty: 1,
      q: String.raw`In the true model \(Y=f(X)+\varepsilon\), the symbol \(\varepsilon\) stands for the ____ . (one word)`,
      answers: ['noise', 'error', 'random error', 'noise term', 'error term'],
      explain: String.raw`\(\varepsilon\) is the random deviation of the response from the conditional mean \(f(X)=E[Y\mid X]\); it has mean 0 given X.` },

    { id: 'l4-q08', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`Linear regression fitted with gradient descent on the squared error. Which description of its three components is correct?`,
      options: [String.raw`Representation: linear model; evaluation: squared error; optimisation: gradient descent`, String.raw`Representation: squared error; evaluation: linear model; optimisation: gradient descent`, String.raw`Representation: gradient descent; evaluation: linear model; optimisation: squared error`, String.raw`Representation: linear model; evaluation: gradient descent; optimisation: squared error`],
      answer: 0,
      explain: String.raw`The family of models is the representation (lines), the score is the evaluation (squared error), and the search procedure is the optimisation (closed form or gradient descent).` },

    /* ---------------- s2 ---------------- */
    { id: 'l4-q09', section: 's2', type: 'num', difficulty: 2,
      q: String.raw`Sold flats (size in m&sup2; to price in thousand EUR): 48 to 70, 52 to 78, 58 to 85, 60 to 90, 65 to 98, 70 to 110, 74 to 115. Predict the price of a 62 m&sup2; flat with kNN, <strong>k = 2</strong> (thousand EUR).`,
      answer: 94, tol: 0.01, unit: 'thousand EUR',
      explain: String.raw`Distances to 62: 60 is 2 away, 65 is 3 away, 58 is 4 away. The two nearest are 60 and 65, prices 90 and 98, so \(\hat y=(90+98)/2=94\). (With k = 3 the lecture gets 91; k = 1 gives 90.)` },

    { id: 'l4-q10', section: 's2', type: 'num', difficulty: 2,
      q: String.raw`Eight training markets, query TV budget 174. The three nearest budgets are 202 (sales 10.90), 223 (sales 17.35) and 120 (sales 12.75). What is the kNN prediction for k = 3 (two decimals)?`,
      answer: 13.67, tol: 0.01,
      explain: String.raw`\(\hat y=(10.90+17.35+12.75)/3=41.00/3=13.67\). For k = 1 it would be 10.90.` },

    { id: 'l4-q11', section: 's2', type: 'mc', difficulty: 1,
      q: String.raw`What does kNN regression with \(k=n\) (all training rows) predict for any query?`,
      options: [String.raw`The mean of all training responses`, String.raw`The response of the nearest row`, String.raw`Zero`, String.raw`The median of the predictors`],
      answer: 0,
      explain: String.raw`All rows are neighbours, so the average of the neighbours' responses is the plain mean: the mean model, the smoothest possible fit.` },

    { id: 'l4-q12', section: 's2', type: 'tf', difficulty: 2,
      q: String.raw`With distinct inputs, kNN with k = 1 has zero training error, so it is guaranteed to predict well on new markets.`,
      answer: false,
      explain: String.raw`Zero training error holds (each point is its own nearest neighbour) but it only reflects memorisation; the test error is usually large because k = 1 follows the noise.` },

    { id: 'l4-q13', section: 's2', type: 'mc', difficulty: 3,
      q: String.raw`Query: 60 m&sup2;, 500 m from the centre. Flat A: 62 m&sup2;, 900 m. Flat B: 80 m&sup2;, 520 m. The SD of area is 10 m&sup2; and of distance 400 m. Which flat is the nearer neighbour with raw distances, and which after standardising?`,
      options: [String.raw`Raw: B; standardised: A`, String.raw`Raw: A; standardised: B`, String.raw`A in both cases`, String.raw`B in both cases`],
      answer: 0,
      explain: String.raw`Raw: A = \(\sqrt{2^2+400^2}\approx400\), B = \(\sqrt{20^2+20^2}\approx28\), so B. Standardised: A = \(\sqrt{0.2^2+1^2}\approx1.02\), B = \(\sqrt{2^2+0.05^2}\approx2.00\), so A. Scaling changes which neighbours are picked.` },

    { id: 'l4-q14', section: 's2', type: 'multi', difficulty: 2,
      q: String.raw`Which statements about kNN regression are true?`,
      options: [String.raw`It stores the training data instead of estimating a global coefficient vector`, String.raw`The prediction is the average response of the k nearest rows`, String.raw`Large k gives a noisier, more flexible fit than small k`, String.raw`Predictors should be on comparable scales`],
      answer: [0, 1, 3],
      explain: String.raw`kNN is instance-based, averages neighbours' responses, and its distance needs comparable scales. Large k averages many rows, so the fit is smoother, not noisier.` },

    { id: 'l4-q15', section: 's2', type: 'mc', difficulty: 3,
      q: String.raw`What does this code print?`,
      code: `import numpy as np
from sklearn.neighbors import KNeighborsRegressor
X = np.array([[48], [52], [58], [60], [65], [70], [74]])
y = np.array([70, 78, 85, 90, 98, 110, 115])
m = KNeighborsRegressor(n_neighbors=3).fit(X, y)
print(m.predict([[62]]))`,
      options: ['[91.]', '[90.]', '[94.]', '[92.28571429]'],
      answer: 0,
      explain: String.raw`The three nearest sizes to 62 are 60, 65, 58 with prices 90, 98, 85; the mean is 91. NumPy prints the array as <code>[91.]</code>. 90 is k = 1, 94 is k = 2, 92.29 is k = 7 (the mean of all).` },

    /* ---------------- s3 ---------------- */
    { id: 'l4-q16', section: 's3', type: 'num', difficulty: 2,
      q: String.raw`Actual y = 3, 5, 9 and predictions 4, 5, 6. What is the MSE (two decimals)?`,
      answer: 3.33, tol: 0.01,
      explain: String.raw`Residuals \(-1, 0, 3\); squares 1, 0, 9; sum 10; \(\mathrm{MSE}=10/3=3.33\).` },

    { id: 'l4-q17', section: 's3', type: 'num', difficulty: 1,
      q: String.raw`The five-point example has \(\mathrm{MSE}=0.48\). What is the RMSE (two decimals)?`,
      answer: 0.69, tol: 0.005,
      explain: String.raw`\(\mathrm{RMSE}=\sqrt{0.48}=0.693\approx0.69\), in the units of y.` },

    { id: 'l4-q18', section: 's3', type: 'num', difficulty: 3,
      q: String.raw`Actual y = 3, 5, 9 and predictions 4, 5, 6. Compute \(R^2\) (two decimals).`,
      answer: 0.46, tol: 0.01,
      explain: String.raw`SSE = 10. \(\bar y=17/3=5.667\), SST = \(7.11+0.44+11.11=18.67\). \(R^2=1-10/18.67=0.464\).` },

    { id: 'l4-q19', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`Why is RMSE never smaller than MAE?`,
      options: [String.raw`Squaring weights large misses more, so the root of the mean square is at least the mean absolute error`, String.raw`RMSE is computed on the training data and MAE on test data`, String.raw`MAE ignores the sign of the residuals while RMSE keeps it`, String.raw`RMSE has the units of y squared`],
      answer: 0,
      explain: String.raw`By the power-mean inequality \(\sqrt{\text{mean}(e^2)}\ge\text{mean}(|e|)\), with equality only when all absolute errors are equal. Both ignore the sign and both are in the units of y.` },

    { id: 'l4-q20', section: 's3', type: 'tf', difficulty: 1,
      q: String.raw`The training error is the honest estimate of how the model will perform on new data.`,
      answer: false,
      explain: String.raw`Training error flatters the model (the practice-exam score). The test error on held-out data is the honest measure.` },

    { id: 'l4-q21', section: 's3', type: 'mc', difficulty: 1,
      q: String.raw`Which data are used to choose the number of neighbours k?`,
      options: [String.raw`Validation data (or cross-validation on the training data)`, String.raw`The final test data, repeatedly`, String.raw`The training data only, by minimising training error`, String.raw`Any data, because k does not affect the fit`],
      answer: 0,
      explain: String.raw`k is a hyperparameter. Minimising training error would always pick k = 1; the test set must stay untouched until the end.` },

    { id: 'l4-q22', section: 's3', type: 'num', difficulty: 1,
      q: String.raw`A model has SSE = 3 and the mean model has SST = 20 on the same rows. What is \(R^2\) (two decimals)?`,
      answer: 0.85, tol: 0.005,
      explain: String.raw`\(R^2=1-3/20=0.85\): the model removes 85 % of the squared error of the mean model.` },

    { id: 'l4-q23', section: 's3', type: 'mc', difficulty: 1,
      q: String.raw`A model has \(R^2=0\) on the evaluation data. What does this mean?`,
      options: [String.raw`It predicts no better than always predicting the mean`, String.raw`It has zero errors`, String.raw`Its coefficients are all zero`, String.raw`It explains 100 % of the variation`],
      answer: 0,
      explain: String.raw`\(R^2=1-\mathrm{SSE}/\mathrm{SST}=0\) means SSE = SST: the same squared error as the mean model. Negative \(R^2\) means worse than the mean.` },

    { id: 'l4-q25', section: 's3', type: 'order', difficulty: 2,
      q: String.raw`Order the roles of the three data sets in time.`,
      items: [String.raw`Fit the coefficients on the training data`, String.raw`Compare candidates and pick k or lambda on the validation data`, String.raw`Fix the final specification`, String.raw`Assess the chosen model once on the test data`],
      explain: String.raw`Training fits parameters, validation selects settings, and only after the specification is fixed is the test set used, once.` },

    { id: 'l4-q26', section: 's3', type: 'open', difficulty: 3,
      q: String.raw`kNN with k = 1 has training RMSE 0 on the Advertising data. A colleague says it is therefore the best model. Respond in a few sentences.`,
      model: String.raw`Zero training error only shows that the model memorised the training rows: every point is its own nearest neighbour. It follows the noise, so on new markets the error is large (like a student who learned the practice answers by heart). The models must be compared on held-out data: choose k on a validation set (lecture: validation RMSE lowest at k = 24, 3.06, against a baseline of 5.47) and report the final error once on an untouched test set.` },

    /* ---------------- s4 ---------------- */
    { id: 'l4-q27', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`Fit a least-squares line to (1, 3), (2, 5), (3, 8). What is the slope \(\hat\beta_1\) (one decimal)?`,
      answer: 2.5, tol: 0.05,
      explain: String.raw`\(\bar x=2\), \(\bar y=5.33\). \(S_{xy}=(-1)(-2.33)+0+(1)(2.67)=5\), \(S_{xx}=1+0+1=2\). \(\hat\beta_1=5/2=2.5\).` },

    { id: 'l4-q28', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`For the same points (1, 3), (2, 5), (3, 8), what is the intercept \(\hat\beta_0\) (two decimals)?`,
      answer: 0.33, tol: 0.01,
      explain: String.raw`\(\hat\beta_0=\bar y-\hat\beta_1\bar x=5.333-2.5\cdot2=0.333\).` },

    { id: 'l4-q29', section: 's4', type: 'num', difficulty: 3,
      q: String.raw`For the five lecture points the normal equations are \(\begin{pmatrix}5&15\\15&55\end{pmatrix}\begin{pmatrix}\beta_0\\\beta_1\end{pmatrix}=\begin{pmatrix}20\\66\end{pmatrix}\). Solve for \(\beta_1\) (one decimal).`,
      answer: 0.6, tol: 0.01,
      explain: String.raw`From the first row \(\beta_0=4-3\beta_1\). The second: \(15(4-3\beta_1)+55\beta_1=66\Rightarrow 60+10\beta_1=66\Rightarrow\beta_1=0.6\), \(\beta_0=2.2\): the lecture's line.` },

    { id: 'l4-q30', section: 's4', type: 'num', difficulty: 3,
      q: String.raw`Gradient descent on the five points, start \(\beta_0=\beta_1=0\), \(\eta=0.05\). The gradient is \(\partial L/\partial\beta_1=-\tfrac2n\sum x_i(y_i-\hat y_i)\). What is \(\beta_1\) after <strong>one</strong> step (two decimals)?`,
      answer: 1.32, tol: 0.01,
      explain: String.raw`At (0, 0), \(\hat y=0\), so \(\sum x_i y_i=2+8+15+16+25=66\) and \(\partial L/\partial\beta_1=-\tfrac25\cdot66=-26.4\). \(\beta_1=0-0.05\cdot(-26.4)=1.32\). (\(\beta_0\) becomes 0.40.)` },

    { id: 'l4-q31', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`Minimise \(L(w)=(w-3)^2\) by gradient descent, \(w_0=0\), \(\eta=0.25\). What is \(w\) after two steps?`,
      answer: 2.25, tol: 0.01,
      explain: String.raw`Slope \(2(w-3)\): at 0 it is \(-6\), so \(w_1=0+0.25\cdot6=1.5\). At 1.5 it is \(-3\), so \(w_2=1.5+0.75=2.25\). Each step halves the distance to 3.` },

    { id: 'l4-q32', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`Gradient descent on \(L(w)=(w-3)^2\) from \(w=0\) with \(\eta=1\). What happens?`,
      options: [String.raw`It jumps 0, 6, 0, 6, ... and never converges`, String.raw`It converges to 3 in one step`, String.raw`It diverges to infinity`, String.raw`It converges slowly to 3`],
      answer: 0,
      explain: String.raw`\(w\leftarrow w-1\cdot2(w-3)=6-w\): 0 gives 6 gives 0. The update factor is \(1-2\eta=-1\). For \(\eta>1\) the factor is below \(-1\) and it diverges.` },

    { id: 'l4-q33', section: 's4', type: 'tf', difficulty: 2,
      q: String.raw`For linear regression with a stable learning rate, the value of the minimum MSE that gradient descent approaches depends on the learning rate \(\eta\).`,
      answer: false,
      explain: String.raw`The minimum is a property of the loss and the data. \(\eta\) only affects whether and how fast it is reached (too large, it diverges; the limit depends on the loss curvature).` },

    { id: 'l4-q34', section: 's4', type: 'fill', difficulty: 2,
      q: String.raw`Solve the normal equations \(X^\top X\beta=X^\top y\) without inverting the matrix. Complete the call.`,
      code: `import numpy as np
beta = np.linalg.____(X.T @ X, X.T @ y)`,
      answers: ['solve'],
      explain: String.raw`<code>np.linalg.solve(A, b)</code> solves \(A\beta=b\) directly, which is numerically more stable than computing \((X^\top X)^{-1}\); library fitters use QR or SVD for the same reason.` },

    { id: 'l4-q35', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`What does this code print?`,
      code: `import numpy as np
from sklearn.linear_model import LinearRegression
x = np.array([[1], [2], [3], [4], [5]])
y = np.array([2, 4, 5, 4, 5])
m = LinearRegression().fit(x, y)
print(round(m.intercept_, 2), round(m.coef_[0], 2), round(m.score(x, y), 2))`,
      options: ['2.2 0.6 0.6', '0.6 2.2 0.6', '2.2 0.6 0.48', '4.0 0.0 0.0'],
      answer: 0,
      explain: String.raw`This is the lecture's example: intercept 2.2, slope 0.6, and <code>score</code> is \(R^2=1-2.4/6=0.6\). 0.48 is the MSE, not \(R^2\).` },

    { id: 'l4-q36', section: 's4', type: 'multi', difficulty: 2,
      q: String.raw`Which statements about the least-squares line (with an intercept) are true?`,
      options: [String.raw`It passes through \((\bar x,\bar y)\)`, String.raw`If x takes at least two distinct values, the minimum is unique`, String.raw`The residuals sum to zero`, String.raw`It can only be found by gradient descent`],
      answer: [0, 1, 2],
      explain: String.raw`\(\hat\beta_0=\bar y-\hat\beta_1\bar x\) forces the line through the means; the loss is convex with a unique minimum when x varies; with an intercept the residuals sum to 0. A closed form exists, so gradient descent is optional.` },

    { id: 'l4-q37', section: 's4', type: 'num', difficulty: 3,
      q: String.raw`Multiple regression on Advertising: \(\hat y=2.939+0.046\,TV+0.189\,radio-0.001\,newspaper\). Predict sales (thousand units, three decimals) for TV = 100, radio = 20, newspaper = 30.`,
      answer: 11.289, tol: 0.01,
      explain: String.raw`\(2.939+4.6+3.78-0.03=11.289\).` },

    { id: 'l4-q38', section: 's4', type: 'match', difficulty: 2,
      q: String.raw`Match each learning rate on the five-point data (start at 0, 0) to what the lecture reports.`,
      pairs: [[String.raw`\(\eta=0.01\)`, 'Converges slowly'], [String.raw`\(\eta=0.05\)`, 'Converges steadily'], [String.raw`\(\eta=0.08\)`, 'Coefficients oscillate, loss converges'], [String.raw`\(\eta=0.09\)`, 'Diverges']],
      explain: String.raw`Convergence needs \(0<\eta<0.085\) here (about \(2/\lambda_{\max}\) of the loss curvature). 0.08 is just inside the limit, so the coefficients zig-zag while the loss still falls; 0.09 is outside.` },

    /* ---------------- s5 ---------------- */
    { id: 'l4-q39', section: 's5', type: 'num', difficulty: 1,
      q: String.raw`How many coefficients (including the intercept) does a polynomial regression of degree 5 have?`,
      answer: 6, tol: 0,
      explain: String.raw`Degree d has \(d+1\) coefficients: \(\beta_0,\dots,\beta_5\).` },

    { id: 'l4-q40', section: 's5', type: 'mc', difficulty: 2,
      q: String.raw`Training RMSE is 0.00 and test RMSE is large. What is the diagnosis?`,
      options: [String.raw`Overfitting (high variance)`, String.raw`Underfitting (high bias)`, String.raw`A good fit`, String.raw`Data leakage into the test set`],
      answer: 0,
      explain: String.raw`The model bends through every training point, noise included, and fails on new data. Underfitting would show large error on both sets.` },

    { id: 'l4-q41', section: 's5', type: 'mc', difficulty: 2,
      q: String.raw`For nested polynomial families fitted by least squares, what happens to the <em>training</em> error as the degree grows?`,
      options: [String.raw`It cannot increase`, String.raw`It follows a U shape`, String.raw`It always increases`, String.raw`It is unrelated to the degree`],
      answer: 0,
      explain: String.raw`A higher-degree family contains every lower-degree model, so its best training fit is at least as good. That is why training error alone cannot select the degree; the <em>test</em> error is U-shaped.` },

    { id: 'l4-q42', section: 's5', type: 'tf', difficulty: 1,
      q: String.raw`Polynomial regression is a linear regression: it is linear in the coefficients, with \(x, x^2,\dots,x^d\) as columns of the design matrix.`,
      answer: true,
      explain: String.raw`The curve is non-linear in x but the model is linear in the \(\beta\)'s, so least squares and the normal equations apply unchanged.` },

    { id: 'l4-q43', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`In a simulation a model has bias&sup2; = 0.22, variance = 0.012 and noise SD \(\sigma=0.25\). What is its expected squared test error (two decimals)?`,
      answer: 0.29, tol: 0.005,
      explain: String.raw`bias&sup2; + variance + \(\sigma^2=0.22+0.012+0.0625=0.2945\approx0.29\). The noise term \(\sigma^2=0.0625\) is irreducible.` },

    { id: 'l4-q44', section: 's5', type: 'multi', difficulty: 2,
      q: String.raw`Which statements about bias and variance are correct?`,
      options: [String.raw`A degree-1 fit to a sine curve has high bias`, String.raw`A degree-9 fit to ten points has high variance across samples`, String.raw`Noise variance can be removed by a more flexible model`, String.raw`More flexibility usually lowers bias but raises variance`],
      answer: [0, 1, 3],
      explain: String.raw`The noise \(\sigma^2\) is irreducible for these predictors; flexibility only moves the bias&ndash;variance balance.` },

    { id: 'l4-q46', section: 's5', type: 'open', difficulty: 3,
      q: String.raw`Explain the bias&ndash;variance trade-off and why the test error is U-shaped in polynomial degree.`,
      model: String.raw`Expected test error = bias&sup2; + variance + noise \(\sigma^2\). A low-degree model cannot represent the true function (high bias, low variance across samples). A high-degree model can, but changes a lot from sample to sample (low bias, high variance). As flexibility grows, bias&sup2; falls and variance rises, so their sum, and the test error, first falls then rises: a U-shape with the best degree in between (degree 3 in the lecture's simulation). Training error keeps falling with degree, so it cannot pick the degree.` },

    /* ---------------- s6 ---------------- */
    { id: 'l4-q47', section: 's6', type: 'num', difficulty: 3,
      q: String.raw`One standardised predictor has OLS slope 3. With the lecture's objective, what is the ridge slope for \(\lambda=0.5\) (use \(\hat\beta=b/(1+\lambda)\))?`,
      answer: 2, tol: 0.01,
      explain: String.raw`\(3/(1+0.5)=2\). Ridge multiplies the OLS slope by \(1/(1+\lambda)\): it shrinks but never reaches exactly 0 (unless \(b=0\)).` },

    { id: 'l4-q48', section: 's6', type: 'num', difficulty: 3,
      q: String.raw`One standardised predictor has OLS slope 2. What is the lasso slope for \(\lambda=0.5\) (soft-threshold \(\operatorname{sign}(b)\max(|b|-\lambda,0)\))?`,
      answer: 1.5, tol: 0.01,
      explain: String.raw`\(2-0.5=1.5\). The lasso subtracts the fixed amount \(\lambda\); for \(\lambda\ge2\) the slope would be exactly 0.` },

    { id: 'l4-q49', section: 's6', type: 'num', difficulty: 2,
      q: String.raw`The lecture's ridge objective is \(\frac1{2n}\sum(y-\hat y)^2+\frac\lambda2\sum\beta^2\), whereas scikit-learn's <code>Ridge(alpha=a)</code> minimises \(\sum(y-\hat y)^2+a\sum\beta^2\). With n = 150 training rows and \(\lambda=0.01\), what <code>alpha</code> reproduces the lecture's fit?`,
      answer: 1.5, tol: 0.01,
      explain: String.raw`Multiply the lecture objective by \(2n\): the penalty becomes \(n\lambda\sum\beta^2\), so \(a=n\lambda=150\cdot0.01=1.5\).` },

    { id: 'l4-q50', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`Why can the lasso set a coefficient exactly to 0 while ridge only shrinks it?`,
      options: [String.raw`The L1 price \(|\beta|\) costs the same for every unit, even the last: a predictor that does not lower the error by at least that price is dropped; the L2 price \(\beta^2\) is almost free near 0`, String.raw`The lasso uses a larger \(\lambda\) than ridge`, String.raw`Ridge does not use the training error`, String.raw`The lasso standardises the predictors, ridge does not`],
      answer: 0,
      explain: String.raw`Ridge's marginal price \(2\beta\) vanishes as \(\beta\to0\), so there is no reason to go all the way to 0; the lasso's marginal price stays constant, creating exact zeros. Both need standardised predictors and any \(\lambda\) can be used with either.` },

    { id: 'l4-q51', section: 's6', type: 'tf', difficulty: 1,
      q: String.raw`Ridge regression performs variable selection by setting some coefficients exactly to zero.`,
      answer: false,
      explain: String.raw`Ridge shrinks all slopes smoothly and almost never to exactly 0, so every predictor stays. The lasso (and the elastic net) select variables.` },

    { id: 'l4-q52', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`What does this code print?`,
      code: `import numpy as np
from sklearn.linear_model import Lasso, Ridge
x = np.array([[1], [2], [3], [4], [5]])
z = (x - x.mean()) / x.std()
y = 2 * z[:, 0]
print(Lasso(alpha=0.5).fit(z, y).coef_, Ridge(alpha=5 * 0.5).fit(z, y).coef_)`,
      options: ['[1.5] [1.33333333]', '[1.33333333] [1.5]', '[2.] [2.]', '[0.] [1.]'],
      answer: 0,
      explain: String.raw`The standardised predictor has mean square 1 and OLS slope 2. Lasso: \(2-0.5=1.5\). Ridge with \(a=n\lambda=2.5\): \(2/(1+0.5)=1.333\).` },

    { id: 'l4-q53', section: 's6', type: 'fill', difficulty: 2,
      q: String.raw`Complete the pipeline so that standardisation is refitted inside every cross-validation fold.`,
      code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LassoCV
pipe = make_pipeline(____(), LassoCV(cv=10))
scores = cross_val_score(pipe, X_train, y_train, cv=5)`,
      answers: ['StandardScaler'],
      explain: String.raw`Putting <code>StandardScaler()</code> inside the pipeline means its mean and SD are learned from the training folds only each time. Scaling all of X first would leak held-out information.` },

    { id: 'l4-q54', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`Which procedure leaks information from the held-out rows into the cross-validated error?`,
      options: [String.raw`<code>Xs = StandardScaler().fit_transform(X)</code> on all rows, then cross-validate the lasso on <code>Xs</code>`, String.raw`A pipeline of scaler plus lasso passed to <code>cross_val_score</code>`, String.raw`Computing scaling statistics on the training folds only in each split`, String.raw`Choosing lambda on the training data and testing once at the end`],
      answer: 0,
      explain: String.raw`Scaling on all rows lets the validation rows influence the mean and SD used in training, so the CV error is optimistic. The other three keep every preprocessing step inside the fold.` },

    { id: 'l4-q56', section: 's6', type: 'mc', difficulty: 1,
      q: String.raw`In a lasso cross-validation, the one-standard-error rule chooses...`,
      options: [String.raw`the largest \(\lambda\) whose CV error is within one SE of the minimum, giving a simpler model`, String.raw`the \(\lambda\) with the smallest test error`, String.raw`the smallest \(\lambda\) in the grid`, String.raw`the \(\lambda\) at which exactly one coefficient is non-zero`],
      answer: 0,
      explain: String.raw`It trades a tiny loss in CV error for a simpler model (lecture: 5 predictors remain). The test set is never used for choosing \(\lambda\).` },

    { id: 'l4-q57', section: 's6', type: 'open', difficulty: 3,
      q: String.raw`Compare ridge and lasso: the penalties, what happens to the coefficients, how correlated predictors are treated, and how \(\lambda\) is chosen.`,
      model: String.raw`Ridge adds \(\lambda\sum\beta_j^2\) (L2); the lasso adds \(\lambda\sum|\beta_j|\) (L1). Ridge shrinks all slopes smoothly towards 0 but almost never exactly to 0, so all predictors stay; the lasso also sets some slopes exactly to 0, so it selects variables and gives a shorter model. With correlated predictors ridge shares the weight (e.g. (2, 2) costs 8 instead of (4, 0) costing 16), while the lasso tends to keep one and drop the others (the elastic net keeps the group). In both cases standardise the predictors, do not penalise the intercept, and choose \(\lambda\) by k-fold cross-validation on the training data (preprocessing refitted inside each fold), never on the test set.` },

    /* ---------------- s7 ---------------- */
    { id: 'l4-q58', section: 's7', type: 'order', difficulty: 1,
      q: String.raw`Order the seven steps of the regression workflow.`,
      items: [String.raw`Question: what do we predict and how is success measured`, String.raw`Split: put a test set aside`, String.raw`Explore the data`, String.raw`Prepare: standardise, create features (fit on training rows)`, String.raw`Fit and tune: choose k or lambda by cross-validation`, String.raw`Evaluate: test RMSE and R&sup2; against the mean model`, String.raw`Interpret: coefficients are associations`],
      explain: String.raw`The test set is set aside before looking closely at the data (step 2) and touched once, in step 6, after all decisions have been made.` },

    { id: 'l4-q59', section: 's7', type: 'num', difficulty: 2,
      q: String.raw`On the 50 test markets the multiple regression has RMSE 2.00 and the mean model has RMSE 5.47. What fraction of the mean model's typical error remains (two decimals)?`,
      answer: 0.37, tol: 0.01,
      explain: String.raw`\(2.00/5.47=0.366\approx0.37\). Always read an error against the baseline: the model's typical miss is about a third of the mean model's.` },

    { id: 'l4-q60', section: 's7', type: 'mc', difficulty: 1,
      q: String.raw`The radio coefficient is 0.189 (sales in thousand units, budgets in thousand dollars). Which interpretation is correct?`,
      options: [String.raw`One thousand dollars more radio is associated with about 189 more units sold, for fixed TV and newspaper`, String.raw`Radio advertising causes 189 extra sales per thousand dollars`, String.raw`Radio is 0.189 times as important as TV`, String.raw`Radio explains 18.9 % of the variance`],
      answer: 0,
      explain: String.raw`Slopes are conditional associations ("holding the others fixed"). Raw slopes depend on units and cannot be compared across predictors; standardised slopes can.` },

    /* ---------------- s8 ---------------- */
    { id: 'l4-q61', section: 's8', type: 'num', difficulty: 3,
      q: String.raw`Points (1,1), (2,2), (3,2), (4,4); least-squares line \(\hat y=0.9x\). What is its training MSE (three decimals)?`,
      answer: 0.175, tol: 0.003,
      explain: String.raw`Fitted values 0.9, 1.8, 2.7, 3.6; residuals 0.1, 0.2, \(-0.7\), 0.4; SSE = \(0.01+0.04+0.49+0.16=0.70\); MSE = 0.70/4 = 0.175.` },

    { id: 'l4-q62', section: 's8', type: 'mc', difficulty: 3,
      q: String.raw`Only a few of many standardised predictors are expected to matter, and you want a short, readable model. Which method fits best, and how do you choose its penalty?`,
      options: [String.raw`Lasso, with \(\lambda\) chosen by cross-validation on the training data`, String.raw`Ridge, with \(\lambda\) chosen on the test set`, String.raw`Plain least squares, with all predictors`, String.raw`kNN with k = 1`],
      answer: 0,
      explain: String.raw`The lasso gives exact zeros (variable selection). The penalty is a hyperparameter: cross-validate on the training data, never on the test set. Ridge keeps all predictors.` },

    { id: 'l4-q63', section: 's8', type: 'tf', difficulty: 2,
      q: String.raw`It is fine to compare several candidate models on the test set, as long as you retrain the winner afterwards.`,
      answer: false,
      explain: String.raw`Choosing on the test set makes it a validation set: the selected score is optimistic because the minimum was picked. Select on validation data or by cross-validation and touch the test set once, for the final model.` },
  ],

  flashcards: [
    { section: 's1', front: String.raw`Three components of a learning algorithm`, back: String.raw`<strong>Representation</strong> (family of models), <strong>evaluation</strong> (score that ranks models), <strong>optimisation</strong> (search for the best model).` },
    { section: 's1', front: String.raw`Regression vs classification`, back: String.raw`Regression: the answer is a <strong>number</strong>. Classification: the answer is a <strong>category</strong>. Both are supervised.` },
    { section: 's1', front: String.raw`Response vs predictor (Advertising)`, back: String.raw`Response \(y\) = sales (thousand units). Predictors \(x\) = TV, radio, newspaper budgets (thousand $). n = 200 markets, p = 3.` },
    { section: 's1', front: String.raw`True model and statistical model`, back: String.raw`True: \(Y=f(X)+\varepsilon\) with \(f(X)=E[Y\mid X]\). Statistical model \(\hat f\) = estimate of \(f\) from the sample.` },
    { section: 's1', front: String.raw`Prediction vs estimation`, back: String.raw`Prediction: accurate \(\hat y\) for new inputs (judged on unseen data). Estimation: parameters and their uncertainty. A coefficient is an association, not automatically a cause.` },
    { section: 's1', front: String.raw`Coefficient vs hyperparameter`, back: String.raw`Coefficient: learned from data (slope 0.0475). Hyperparameter: set by us before fitting (k, \(\lambda\), degree).` },
    { section: 's2', front: String.raw`kNN regression formula`, back: String.raw`\(\hat y(x_q)=\frac1k\sum_{i\in N_k(x_q)}y_i\): the mean response of the k nearest training rows.` },
    { section: 's2', front: String.raw`Effect of k in kNN`, back: String.raw`Small k: follows single neighbours (flexible, noisy; k = 1 has zero training error). Large k: smooth. k = n: the mean model.` },
    { section: 's2', front: String.raw`Why standardise predictors for kNN?`, back: String.raw`Distances mix units; a feature with a large range dominates. Fit the scaling statistics on training rows only.` },
    { section: 's2', front: String.raw`kNN example: 62 m&sup2; flat, k = 3`, back: String.raw`Neighbours 60, 65, 58 m&sup2; with prices 90, 98, 85: \(\hat y=(90+98+85)/3=91\) thousand EUR.` },
    { section: 's3', front: String.raw`Why test on unseen data?`, back: String.raw`Training error flatters the model (memorised practice questions); test error is the honest exam score.` },
    { section: 's3', front: String.raw`MSE, RMSE, MAE`, back: String.raw`\(\mathrm{MSE}=\frac1n\sum(y-\hat y)^2\), \(\mathrm{RMSE}=\sqrt{\mathrm{MSE}}\) (units of y), \(\mathrm{MAE}=\frac1n\sum|y-\hat y|\). RMSE \(\ge\) MAE; MAE less outlier-sensitive.` },
    { section: 's3', front: String.raw`\(R^2\) formula and reading`, back: String.raw`\(R^2=1-\mathrm{SSE}/\mathrm{SST}\), SST = squared errors of the mean model. 1 = perfect, 0 = as good as the mean, can be negative.` },
    { section: 's3', front: String.raw`Five-point example numbers`, back: String.raw`Line \(\hat y=2.2+0.6x\): SSE 2.40, MSE 0.48, RMSE 0.69, MAE 0.64, SST 6.0, \(R^2=0.60\).` },
    { section: 's3', front: String.raw`Training, validation, test roles`, back: String.raw`Training: fit parameters. Validation: select settings (k, \(\lambda\)). Test: assess the final model once.` },
    { section: 's3', front: String.raw`kNN on Advertising (TV only)`, back: String.raw`150 train / 50 validation; best k = 24 with validation RMSE 3.06; mean baseline RMSE 5.47; validation \(R^2=0.67\).` },
    { section: 's4', front: String.raw`Least-squares slope and intercept`, back: String.raw`\(\hat\beta_1=S_{xy}/S_{xx}=\frac{\sum(x-\bar x)(y-\bar y)}{\sum(x-\bar x)^2}\), \(\hat\beta_0=\bar y-\hat\beta_1\bar x\). Line passes through \((\bar x,\bar y)\).` },
    { section: 's4', front: String.raw`Normal equations`, back: String.raw`\(X^\top X\hat\beta=X^\top y\), \(\hat\beta=(X^\top X)^{-1}X^\top y\); X has a column of ones for the intercept. Solve, do not invert (QR/SVD).` },
    { section: 's4', front: String.raw`Interpret intercept and slope (TV model)`, back: String.raw`\(\hat y=7.03+0.0475\,TV\): zero TV gives about 7,033 units; each extra 1,000 $ of TV goes with about 47.5 more units. Do not extrapolate far beyond the data.` },
    { section: 's4', front: String.raw`Gradient-descent update`, back: String.raw`\(\beta\leftarrow\beta-\eta\nabla L\). For MSE: \(\partial L/\partial\beta_0=-\frac2n\sum r_i\), \(\partial L/\partial\beta_1=-\frac2n\sum x_ir_i\), \(r_i=y_i-\hat y_i\). Update both simultaneously.` },
    { section: 's4', front: String.raw`Learning-rate behaviour`, back: String.raw`Too small: slow. Too large: oscillates then diverges (here \(\eta<0.085\); 0.09 diverges). The minimum does not depend on \(\eta\); standardising helps the curvature.` },
    { section: 's4', front: String.raw`Gradient descent on \((w-3)^2\), \(\eta=0.25\), \(w_0=0\)`, back: String.raw`w: 0, 1.5, 2.25, 2.625, 2.8125 ... each step halves the distance to 3. \(\eta=1\): 0, 6, 0, 6 forever; \(\eta>1\): diverges.` },
    { section: 's4', front: String.raw`Advertising multiple regression fit`, back: String.raw`\(\hat\beta=(2.939,\,0.046,\,0.189,\,-0.001)\) for intercept, TV, radio, newspaper. Radio: 1,000 $ goes with 189 units, holding TV and newspaper fixed.` },
    { section: 's5', front: String.raw`Polynomial regression`, back: String.raw`\(\hat y=\beta_0+\beta_1x+\dots+\beta_dx^d\): linear in the coefficients; powers of x are new design-matrix columns; d + 1 coefficients.` },
    { section: 's5', front: String.raw`Underfit / good fit / overfit`, back: String.raw`Underfit: large train and test error. Good: follows pattern, ignores noise. Overfit: tiny train error, large test error.` },
    { section: 's5', front: String.raw`Test error vs flexibility`, back: String.raw`Training error never increases with degree (nested families); test error is <strong>U-shaped</strong>. Lecture: best degree 5 on the held-out curve, degree 9 training error ~0.` },
    { section: 's5', front: String.raw`Bias-variance decomposition`, back: String.raw`Expected test error = bias&sup2; + variance + \(\sigma^2\). Flexibility: bias down, variance up. \(\sigma^2\) irreducible. Lecture: degree 1 bias&sup2; 0.22, var 0.012; degree 9 var 0.42; best total at degree 3.` },
    { section: 's6', front: String.raw`Regularisation idea`, back: String.raw`Total cost = training error + \(\lambda\)&middot;size of coefficients. \(\lambda=0\): OLS; moderate: best test error; very large: predicts about the mean (underfit).` },
    { section: 's6', front: String.raw`Ridge objective`, back: String.raw`\(\frac1{2n}\sum(y-\hat y)^2+\frac\lambda2\sum\beta_j^2\). L2 penalty: shrinks all slopes, rarely exactly 0. Single standardised predictor: \(b/(1+\lambda)\).` },
    { section: 's6', front: String.raw`Lasso objective`, back: String.raw`\(\frac1{2n}\sum(y-\hat y)^2+\lambda\sum|\beta_j|\). L1 penalty: exact zeros, selects variables. Single standardised predictor: \(\operatorname{sign}(b)\max(|b|-\lambda,0)\).` },
    { section: 's6', front: String.raw`Why lasso gives exact zeros`, back: String.raw`L1 charges a fixed price per unit, even the last; a predictor that does not lower the error by at least that price gets exactly 0. L2 (\(\beta^2\)) is almost free near 0.` },
    { section: 's6', front: String.raw`Regularisation rules`, back: String.raw`Standardise predictors first; do not penalise the intercept; choose \(\lambda\) by cross-validation on training data, never on the test set.` },
    { section: 's6', front: String.raw`Elastic net`, back: String.raw`Mix of L1 and L2 with weight \(\rho\) on L1 (\(\rho=1\): lasso). Sets some to 0, keeps correlated groups together; hyperparameters \(\lambda,\rho\).` },
    { section: 's6', front: String.raw`Advertising, \(\lambda=0.5\), standardised slopes`, back: String.raw`OLS: TV 3.92, radio 2.79, newspaper \(-0.02\). Ridge: TV 2.64, newspaper 0.26. Lasso: newspaper exactly 0; TV, radio each lose ~0.47.` },
    { section: 's6', front: String.raw`CV for \(\lambda\) without leakage`, back: String.raw`Per fold: standardise on training folds, fit the \(\lambda\) path, record validation MSE; average over folds; pick \(\lambda\) (or 1-SE rule); refit on all training rows.` },
    { section: 's7', front: String.raw`Seven-step regression workflow`, back: String.raw`Question, split, explore, prepare (fit on train), fit and tune (CV), evaluate (test RMSE, \(R^2\) vs mean model), interpret.` },
    { section: 's7', front: String.raw`Advertising test result`, back: String.raw`150 train / 50 test: test RMSE 2.00 vs 5.47 for the mean model; test \(R^2=0.858\), training \(R^2=0.907\). Only the test value estimates new-market error.` },
    { section: 's7', front: String.raw`Why raw coefficients cannot rank predictors`, back: String.raw`They depend on units. Compare slopes per standard deviation (TV 3.93, radio 2.80, newspaper \(-0.02\)). All are conditional associations.` }
  ],

  glossary: [
    { term: 'Regression', section: 's1', def: String.raw`Supervised learning task whose answer is a number.` },
    { term: 'Supervised learning', section: 's1', def: String.raw`Learning from examples whose correct answer is known, then answering for new cases.` },
    { term: 'Response', section: 's1', def: String.raw`The number to predict (outcome, dependent variable); \(y\).` },
    { term: 'Predictor', section: 's1', def: String.raw`A variable used to predict the response (feature, covariate); \(x\).` },
    { term: 'Residual', section: 's1', def: String.raw`Actual minus predicted, \(e=y-\hat y\): the error on one row.` },
    { term: 'Coefficient', section: 's1', def: String.raw`A number inside the model that is learned from the data, such as a slope \(\beta_1\).` },
    { term: 'Hyperparameter', section: 's1', def: String.raw`A setting chosen by us before fitting: k, \(\lambda\), polynomial degree.` },
    { term: 'Representation', section: 's1', def: String.raw`The family of models a learning algorithm searches.` },
    { term: 'Evaluation', section: 's1', def: String.raw`The score that ranks candidate models.` },
    { term: 'Optimisation', section: 's1', def: String.raw`The search for the best model: closed form, gradient descent, grid search...` },
    { term: 'Prediction vs estimation', section: 's1', def: String.raw`Prediction aims at accurate values on new inputs; estimation (inference) at parameters and their uncertainty.` },
    { term: 'k-nearest neighbours (kNN)', section: 's2', def: String.raw`Predicts from the k closest training rows: mean of their responses (regression) or majority vote (classification).` },
    { term: 'Query point', section: 's2', def: String.raw`The new predictor vector \(x_q\) for which a prediction is required.` },
    { term: 'Euclidean distance', section: 's2', def: String.raw`\(d(a,b)=\sqrt{\sum_j(a_j-b_j)^2}\); needs comparable scales.` },
    { term: 'Mean model', section: 's2', def: String.raw`The constant prediction \(\hat y=\bar y\); kNN with k = n; the baseline for \(R^2\).` },
    { term: 'Training / validation / test data', section: 's3', def: String.raw`Rows to fit parameters / to select settings / to assess the final model once.` },
    { term: 'MSE', section: 's3', def: String.raw`Mean squared error \(\frac1n\sum(y-\hat y)^2\), in squared units of y.` },
    { term: 'RMSE', section: 's3', def: String.raw`Square root of the MSE: the typical size of an error in the units of y.` },
    { term: 'MAE', section: 's3', def: String.raw`Mean absolute error \(\frac1n\sum|y-\hat y|\); less sensitive to outliers than RMSE.` },
    { term: 'R-squared', section: 's3', def: String.raw`\(1-\mathrm{SSE}/\mathrm{SST}\): the share of the squared error of the mean model that the model removes; may be negative.` },
    { term: 'SSE and SST', section: 's3', def: String.raw`SSE: squared errors of the model; SST: squared errors of the mean model.` },
    { term: 'Ordinary least squares (OLS)', section: 's4', def: String.raw`Choosing coefficients that minimise the training MSE (sum of squared residuals).` },
    { term: 'Intercept and slope', section: 's4', def: String.raw`\(\beta_0\): prediction at x = 0; \(\beta_1\): change in the prediction per unit of x.` },
    { term: 'Normal equations', section: 's4', def: String.raw`\(X^\top X\hat\beta=X^\top y\): the conditions that set the derivatives of the training MSE to zero.` },
    { term: 'Design matrix', section: 's4', def: String.raw`The \(n\times(p+1)\) matrix of predictors with a leading column of ones for the intercept.` },
    { term: 'Gradient descent', section: 's4', def: String.raw`Iterative minimisation: \(\beta\leftarrow\beta-\eta\nabla L\).` },
    { term: 'Learning rate', section: 's4', def: String.raw`The step size \(\eta>0\) of gradient descent; too small is slow, too large diverges.` },
    { term: 'Polynomial regression', section: 's5', def: String.raw`Least squares on features \(x,x^2,\dots,x^d\); linear in the coefficients.` },
    { term: 'Underfitting', section: 's5', def: String.raw`Model too simple; large error on training and test data.` },
    { term: 'Overfitting', section: 's5', def: String.raw`Model fits training noise; tiny training error, large test error.` },
    { term: 'Bias', section: 's5', def: String.raw`Systematic error of the average fit: \(E[\hat f(x)]-f(x)\).` },
    { term: 'Variance (of a fit)', section: 's5', def: String.raw`Spread of the fitted function around its average over training sets.` },
    { term: 'Irreducible noise', section: 's5', def: String.raw`The variance \(\sigma^2\) of \(\varepsilon\): error that remains whatever the model.` },
    { term: 'Regularisation', section: 's6', def: String.raw`Adding a penalty on coefficient size to the training error to control overfitting.` },
    { term: 'Ridge (L2)', section: 's6', def: String.raw`Penalty \(\lambda\sum\beta_j^2\): shrinks all slopes, rarely to exactly 0.` },
    { term: 'Lasso (L1)', section: 's6', def: String.raw`Penalty \(\lambda\sum|\beta_j|\): shrinks and sets some slopes exactly to 0 (variable selection).` },
    { term: 'Elastic net', section: 's6', def: String.raw`Mix of L1 and L2 penalties with weight \(\rho\) on L1.` },
    { term: 'k-fold cross-validation', section: 's6', def: String.raw`Each of k folds is held out once; the k validation errors are averaged.` },
    { term: 'One-standard-error rule', section: 's6', def: String.raw`Choose the largest \(\lambda\) whose CV error is within one SE of the minimum.` },
    { term: 'Data leakage', section: 's6', def: String.raw`Information from held-out rows entering the fit, e.g. through standardisation statistics; makes errors optimistic.` },
    { term: 'Standardisation', section: 's6', def: String.raw`Rescaling a predictor to mean 0, SD 1 (fitted on training rows) so one penalty treats all coefficients alike.` },
    { term: 'Conditional association', section: 's7', def: String.raw`What a regression coefficient measures: the association with y holding the other predictors fixed; not a causal effect.` }
  ],

  cheats: [
    { title: 'Learning algorithm = 3 parts', html: String.raw`<ul><li><strong>Representation</strong>: family of models (lines, kNN, trees, nets).</li><li><strong>Evaluation</strong>: the score (squared error, accuracy, likelihood).</li><li><strong>Optimisation</strong>: the search (closed form, gradient descent, grid search).</li></ul>` },
    { title: 'kNN regression', html: String.raw`<ul><li>\(\hat y=\frac1k\sum_{i\in N_k}y_i\); classification: majority vote.</li><li>k = 1: zero training error; k = n: mean model.</li><li>Standardise predictors (training statistics). Choose k on validation data.</li><li>Lecture: best k = 24, validation RMSE 3.06 vs 5.47 baseline.</li></ul>` },
    { title: 'Error measures', html: String.raw`\[ \mathrm{MSE}=\tfrac1n\sum e_i^2,\ \mathrm{RMSE}=\sqrt{\mathrm{MSE}},\ \mathrm{MAE}=\tfrac1n\sum|e_i|,\ R^2=1-\tfrac{\mathrm{SSE}}{\mathrm{SST}} \]<ul><li>\(e=y-\hat y\); RMSE \(\ge\) MAE; \(R^2=0\) for the mean model, can be negative.</li><li>Report on test data, compared with the mean model.</li></ul>` },
    { title: 'Least squares by hand', html: String.raw`\[ \hat\beta_1=\frac{S_{xy}}{S_{xx}},\quad \hat\beta_0=\bar y-\hat\beta_1\bar x \]<ul><li>Five points (1,2),(2,4),(3,5),(4,4),(5,5): \(S_{xy}=6,S_{xx}=10\): line \(2.2+0.6x\), SSE 2.4, \(R^2=0.6\).</li><li>Passes through \((\bar x,\bar y)\); residuals sum to 0.</li></ul>` },
    { title: 'Normal equations and matrix form', html: String.raw`\[ \hat\beta=(X^\top X)^{-1}X^\top y \]<ul><li>X: n x (p+1), first column of ones.</li><li>Use <code>np.linalg.solve</code> / QR / SVD, not an explicit inverse.</li></ul><pre class="code"><code>beta = np.linalg.solve(X.T @ X, X.T @ y)</code></pre>` },
    { title: 'Gradient descent', html: String.raw`\[ \beta\leftarrow\beta-\eta\nabla L,\quad \tfrac{\partial L}{\partial\beta_0}=-\tfrac2n\sum r_i,\ \tfrac{\partial L}{\partial\beta_1}=-\tfrac2n\sum x_ir_i \]<ul><li>Five points, start (0,0), \(\eta=0.05\): (0.4,1.32), then (0.364,1.068).</li><li>Converges for \(\eta<0.085\) here; 0.09 diverges. \((w-3)^2\): \(\eta=1\) oscillates, \(\eta>1\) diverges.</li></ul>` },
    { title: 'Polynomial regression and overfitting', html: String.raw`<ul><li>Degree d: d + 1 coefficients; linear in the \(\beta\)'s.</li><li>Training error never increases with d; test error is U-shaped.</li><li>Underfit: both large. Overfit: train tiny, test large.</li></ul>` },
    { title: 'Bias-variance', html: String.raw`\[ E[(y-\hat f)^2]=\text{bias}^2+\text{variance}+\sigma^2 \]<ul><li>Flexibility: bias down, variance up; \(\sigma^2\) irreducible.</li><li>Lecture simulation: degree 1 bias&sup2; 0.22; degree 9 variance 0.42; best at degree 3.</li></ul>` },
    { title: 'Ridge vs lasso vs elastic net', html: String.raw`<table class="tbl compact"><thead><tr><th></th><th>Ridge</th><th>Lasso</th><th>Elastic net</th></tr></thead><tbody><tr><th>Penalty</th><td>\(\lambda\sum\beta^2\)</td><td>\(\lambda\sum|\beta|\)</td><td>mix, weight \(\rho\)</td></tr><tr><th>Zeros?</th><td>no</td><td>yes</td><td>yes</td></tr><tr><th>Correlated</th><td>shares</td><td>keeps one</td><td>keeps group</td></tr><tr><th>Single predictor</th><td>\(b/(1+\lambda)\)</td><td>soft-threshold</td><td></td></tr></tbody></table>` },
    { title: 'Regularisation rules', html: String.raw`<ul><li>Standardise predictors (training stats); do not penalise the intercept.</li><li>\(\lambda\ge0\): 0 = OLS, huge = mean model.</li><li>Choose \(\lambda\) by k-fold CV on training data; 1-SE rule gives a simpler model.</li><li>sklearn: <code>Ridge(alpha)</code> with alpha = n&middot;\(\lambda\); <code>Lasso(alpha)</code> with alpha = \(\lambda\).</li></ul>` },
    { title: 'Leak-free CV pipeline', html: String.raw`<pre class="code"><code>from sklearn.pipeline import make_pipeline
pipe = make_pipeline(StandardScaler(), LassoCV(cv=10))
cross_val_score(pipe, X_train, y_train, cv=5)</code></pre><ul><li>Every preprocessing step is refitted inside each fold.</li><li>Test set: touched once, at the very end.</li></ul>` },
    { title: 'Advertising numbers', html: String.raw`<ul><li>n = 200, p = 3; mean sales 14.02. TV line: \(7.03+0.0475\,TV\).</li><li>Multiple fit: (2.939, 0.046, 0.189, \(-0.001\)).</li><li>Test (150/50): RMSE 2.00 vs 5.47, \(R^2=0.858\) (train 0.907).</li><li>\(\lambda=0.5\) standardised: OLS 3.92/2.79/\(-0.02\); ridge TV 2.64, newspaper 0.26; lasso newspaper 0.</li></ul>` }
  ]
};
