/* Data file of one topic. Every text field is HTML and may contain \( … \) math and <code>…</code>.
   ALWAYS write strings with String.raw`…` so that backslashes in LaTeX survive. */
window.VNP_DATA = window.VNP_DATA || {};
window.VNP_DATA.l1 = {
  sections: [
    { id: 's1', title: 'Describing one variable' },
    { id: 's2', title: 'Second section' },
    { id: 's3', title: 'Third section' }
  ],

  questions: [
    { id: 'l1-q01', section: 's1', type: 'mc', difficulty: 1,
      q: String.raw`Which measure of centre is robust to outliers?`,
      options: [String.raw`The mean \( \bar{x} \)`, String.raw`The median`, String.raw`The standard deviation`, String.raw`The range`],
      answer: 1,
      explain: String.raw`The median depends only on the middle of the sorted values, so one extreme value barely moves it. The mean uses every value.` },

    { id: 'l1-q02', section: 's1', type: 'multi', difficulty: 2,
      q: String.raw`Which of these are measures of <em>spread</em>?`,
      options: [String.raw`Standard deviation`, String.raw`Median`, String.raw`IQR`, String.raw`Mode`],
      answer: [0, 2],
      explain: String.raw`SD and IQR describe spread; the median and the mode describe the centre.` },

    { id: 'l1-q03', section: 's1', type: 'tf', difficulty: 1,
      q: String.raw`A histogram of a right-skewed variable has its long tail on the right.`,
      answer: true,
      explain: String.raw`Skew is named after the side of the long tail.` },

    { id: 'l1-q04', section: 's1', type: 'num', difficulty: 2,
      q: String.raw`Twelve delivery times sum to 274 minutes. What is the sample mean, in minutes (one decimal)?`,
      answer: 22.8, tol: 0.05, unit: 'min',
      explain: String.raw`\( \bar{x} = 274 / 12 = 22.83 \approx 22.8 \).` },

    { id: 'l1-q05', section: 's2', type: 'fill', difficulty: 2,
      q: String.raw`Complete the call so that the scaler learns its parameters from the training rows only.`,
      code: String.raw`scaler = StandardScaler()
X_train_s = scaler.____(X_train)
X_test_s = scaler.transform(X_test)`,
      answers: ['fit_transform'],
      explain: String.raw`<code>fit_transform</code> on the training set, plain <code>transform</code> on the test set.` },

    { id: 'l1-q06', section: 's2', type: 'fill', difficulty: 3,
      q: String.raw`Fill both blanks: a 95% confidence interval for the mean is \( \bar{x} \pm (1) \cdot (2) \).`,
      blanks: [['1.96', 'z', 't', 'critical value'], ['SE', 'standard error', 's/sqrt(n)']],
      explain: String.raw`Estimate ± critical value × standard error.` },

    { id: 'l1-q07', section: 's2', type: 'order', difficulty: 2,
      q: String.raw`Order the steps of the data science process.`,
      items: [String.raw`Frame the question`, String.raw`Acquire the data`, String.raw`Prepare the data`, String.raw`Explore and model`, String.raw`Evaluate`, String.raw`Communicate and deploy`],
      explain: String.raw`The process runs from the question to the deployed result (and loops back).` },

    { id: 'l1-q08', section: 's3', type: 'match', difficulty: 2,
      q: String.raw`Match each variable to its type.`,
      pairs: [[String.raw`Payment method`, 'Nominal'], [String.raw`Rating, 1 to 5 stars`, 'Ordinal'], [String.raw`Items in an order`, 'Discrete'], [String.raw`Delivery time in minutes`, 'Continuous']],
      explain: String.raw`Labels without order are nominal; ordered labels are ordinal; counts are discrete; measurements are continuous.` },

    { id: 'l1-q09', section: 's3', type: 'open', difficulty: 3,
      q: String.raw`Explain in two or three sentences why the test set must not be used to choose a hyperparameter.`,
      model: String.raw`Choosing on the test set fits the choice to those rows, so the test error becomes an optimistic estimate. The test set must stay untouched until the very end; hyperparameters are chosen on a validation set or by cross-validation.` },

    { id: 'l1-q10', section: 's3', type: 'mc', difficulty: 3,
      q: String.raw`What does this cell print?`,
      code: String.raw`import numpy as np
x = np.array([2, 4, 6, 8])
print(x.std(), round(x.std(ddof=1), 2))`,
      options: ['2.24 2.58', '2.58 2.24', '2.24 2.24', '5.0 6.67'],
      answer: 0,
      explain: String.raw`NumPy defaults to <code>ddof=0</code> (divide by \(n\)): \( \sqrt{20/4} = 2.24 \). With <code>ddof=1</code>: \( \sqrt{20/3} = 2.58 \).` }
  ],

  flashcards: [
    { section: 's1', front: String.raw`Which measure of centre should you report for skewed data?`, back: String.raw`The <strong>median</strong> (with the IQR), because the mean is pulled toward the tail.` },
    { section: 's2', front: String.raw`Standard error of the mean`, back: String.raw`\( SE = \dfrac{s}{\sqrt{n}} \) — the standard deviation of the sample mean across repeated samples.` }
  ],

  glossary: [
    { term: 'Statistic', section: 's1', def: String.raw`A number computed from a sample, such as \( \bar{x} \) or \( s \).` },
    { term: 'Parameter', section: 's1', def: String.raw`A number describing the population, such as \( \mu \) or \( \sigma \).` }
  ],

  cheats: [
    { title: 'Centre and spread', html: String.raw`
      <ul>
        <li>Mean \( \bar{x} = \frac{1}{n}\sum x_i \); median = middle value.</li>
        <li>\( s = \sqrt{\frac{1}{n-1}\sum (x_i-\bar{x})^2} \), \( IQR = Q_3 - Q_1 \).</li>
      </ul>` },
    { title: 'pandas summary', html: String.raw`<pre class="code"><code>df["x"].agg(["mean", "median", "std"])
df.describe()</code></pre>` }
  ]
};
