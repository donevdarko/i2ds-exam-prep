/* Auditory exercise 3: Data preparation */
window.VNP_DATA = window.VNP_DATA || {};
window.VNP_DATA.a3 = {
  sections: [
    { id: 's1', title: 'The table and its disguised gaps' },
    { id: 's2', title: 'Where the gaps are and why: MCAR, MAR, MNAR' },
    { id: 's3', title: 'Deletion or imputation, and why the split comes first' },
    { id: 's4', title: 'Imputation: simple, nearest-neighbour, iterative, with flags' },
    { id: 's5', title: 'Interpolation: gaps in a time series' },
    { id: 's6', title: 'Outliers: detect, understand, then decide' },
    { id: 's7', title: 'Encoding categories: ordinal, one-hot, frequency' },
    { id: 's8', title: 'Scaling and power transforms' },
    { id: 's9', title: 'One pipeline, leakage, and the prepared table' },
    { id: 's10', title: 'Summary, decision guide and exam-style tasks' }
  ],

  questions: [
    { id: 'a3-q01', section: 's1', type: 'mc', difficulty: 1,
      q: String.raw`The Automobile file writes a missing value as <code>?</code>. What happens if it is read with a plain <code>pd.read_csv("automobile.csv")</code>?`,
      options: [String.raw`Every column that contains a <code>?</code> is read as text, so numbers such as horsepower become strings and <code>isna()</code> finds nothing there`, String.raw`pandas converts every <code>?</code> to <code>NaN</code> automatically`, String.raw`The rows that contain a <code>?</code> are dropped while reading`, String.raw`The <code>?</code> is read as the number 0`],
      answer: 0,
      explain: String.raw`<code>?</code> is not a number and not one of the strings pandas treats as missing by default, so a column holding even one <code>?</code> stays text. The fix is <code>na_values="?"</code>. Nothing is dropped and nothing becomes 0.` },

    { id: 'a3-q02', section: 's1', type: 'fill', difficulty: 2,
      q: String.raw`Complete the call so that every <code>?</code> in the file becomes <code>NaN</code> while reading.`,
      code: String.raw`cars = pd.read_csv(DATA / "automobile.csv", ____="?")`,
      answers: ['na_values', 'na_values='],
      explain: String.raw`<code>na_values</code> lists the strings (or numbers) that must be read as missing. It also accepts a list, e.g. <code>na_values=["?", "N/A", -999]</code>.` },

    { id: 'a3-q03', section: 's1', type: 'multi', difficulty: 2,
      q: String.raw`Which observations suggest <em>disguised</em> missing values (values that are missing but are not written as NaN)?`,
      options: [String.raw`A column that should be numeric has dtype text`, String.raw`The minimum of the column <code>age</code> in a survey of adults is 0`, String.raw`The value -999 appears 300 times in a salary column`, String.raw`<code>describe()</code> shows a count of 164 for a table of 205 rows`],
      answer: [0, 1, 2],
      explain: String.raw`A numeric column read as text, an impossible value such as age 0, and a sentinel repeated suspiciously often are all typical disguises. A count below the number of rows is a <em>real</em> NaN that pandas already sees; it is not disguised.` },

    { id: 'a3-q04', section: 's1', type: 'num', difficulty: 1,
      q: String.raw`<code>cars.describe()</code> shows <code>count = 164</code> for <code>normalized-losses</code> in a table of 205 rows. How many values are missing?`,
      answer: 41, tol: 0.5, unit: 'values',
      explain: String.raw`205 - 164 = 41, which is also what <code>cars.isna().sum()</code> reports (20 % of the column).` },

    { id: 'a3-q05', section: 's1', type: 'match', difficulty: 2,
      q: String.raw`Match each column of the Automobile table with the treatment the notebook gives it.`,
      pairs: [[String.raw`<code>curb-weight</code> (pounds)`, 'impute, then standardize'], [String.raw`<code>num-of-cylinders</code> (words with an order)`, 'ordinal encoding in the true order'], [String.raw`<code>body-style</code> (no order)`, 'one-hot encoding'], [String.raw`<code>make</code> (22 values, several rare)`, 'frequency encoding']],
      explain: String.raw`The kind of column decides the treatment: measurements are imputed and scaled, ordered counts get an explicit order, unordered labels get one column per category, and a many-valued label is frequency encoded.` },

    { id: 'a3-q06', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`In the output of <code>cars.describe().T</code>, <code>compression-ratio</code> has Q3 = 9.4 but a maximum of 23 and a standard deviation of 4.0. What does this hint at?`,
      options: [String.raw`A small group of very large values (the diesel cars) stretching the right end`, String.raw`That the column has many missing values`, String.raw`That the column is already standardized`, String.raw`That the column contains text`],
      answer: 0,
      explain: String.raw`A maximum far above Q3 together with a standard deviation much larger than the width of the middle half signals a small group of extreme values. Here they are the 18 diesel cars with a ratio of about 22.` },

    { id: 'a3-q07', section: 's2', type: 'mc', difficulty: 1,
      q: String.raw`A lab technician drops a random test tube, so which samples are lost depends on nothing. This is:`,
      options: [String.raw`MCAR`, String.raw`MAR`, String.raw`MNAR`, String.raw`A structural gap`],
      answer: 0,
      explain: String.raw`MCAR: the chance of a gap depends on nothing, so the observed values are a fair sample of all values.` },

    { id: 'a3-q08', section: 's2', type: 'mc', difficulty: 2,
      q: String.raw`The losses (<code>normalized-losses</code>) are missing for <em>every</em> car of four makes and for none of seven others. What can you conclude from the table alone?`,
      options: [String.raw`The gaps are not MCAR, because they depend on an observed column (the make); whether they also depend on the losses themselves cannot be checked`, String.raw`The gaps are MCAR, because the share is the same on average`, String.raw`The gaps are MNAR, because the missing values are the large ones`, String.raw`The gaps are MAR, which the table proves`],
      answer: 0,
      explain: String.raw`Different missing shares across makes rule out MCAR. MAR versus MNAR cannot be decided from the table, because that would need the hidden values. The table can rule MCAR out but never prove MAR.` },

    { id: 'a3-q09', section: 's2', type: 'tf', difficulty: 2,
      q: String.raw`In the simulation, hiding the 30 % of cars with the highest horsepower (MNAR) can be repaired by regressing horsepower on engine size, because engine size is observed.`,
      answer: false,
      explain: String.raw`That repair works under MAR, where an observed column (engine size) explains which values vanish. Under MNAR the chance of a gap depends on the horsepower itself, and nothing observed fully explains it, so every fill stays biased.` },

    { id: 'a3-q10', section: 's2', type: 'num', difficulty: 3,
      q: String.raw`The true mean horsepower of the 203 complete cars is 104.3. When the 30 % highest-horsepower cars are hidden (MNAR), the mean of the observed cars is 83.6. What is the bias (observed minus true), to one decimal?`,
      answer: -20.7, tol: 0.15, unit: 'hp',
      explain: String.raw`83.6 - 104.3 = -20.7. The powerful cars are the ones that disappear, so the observed mean is too low. Under MCAR the bias was only +0.6 (104.9).` },

    { id: 'a3-q11', section: 's2', type: 'mc', difficulty: 2,
      q: String.raw`<code>bore</code> and <code>stroke</code> are missing for exactly the same four Mazdas with a rotary engine. What kind of gap is this, and what is the sensible treatment?`,
      options: [String.raw`The value does not exist (a rotor has no cylinders): fill with a typical value and add a missingness flag`, String.raw`MCAR: delete the four rows`, String.raw`MNAR: drop the two columns`, String.raw`MAR: fill with the make's mean and ignore the flag`],
      answer: 0,
      explain: String.raw`A structural gap: it is not unrecorded but non-existent. Any fill is a stand-in, so a flag (<code>add_indicator=True</code>) must mark exactly these cars. Deleting the rows would discard data about a whole engine type.` },

    { id: 'a3-q12', section: 's2', type: 'match', difficulty: 1,
      q: String.raw`Match each situation with its missingness mechanism.`,
      pairs: [[String.raw`A random test tube is dropped`, 'MCAR'], [String.raw`Older respondents skip the income question, and age is recorded`, 'MAR'], [String.raw`People with very high incomes refuse to state their income`, 'MNAR']],
      explain: String.raw`MCAR depends on nothing, MAR on another observed column (age), MNAR on the missing value itself (the income).` },

    { id: 'a3-q13', section: 's2', type: 'open', difficulty: 3,
      q: String.raw`Explain in a few sentences why the table can rule out MCAR but can never prove MAR. Use <code>normalized-losses</code> as the example.`,
      model: String.raw`If the share of missing losses differs between groups of an observed column (it is 100 % for four makes and 0 % for seven others), the chance of a gap depends on something, so the gaps are not MCAR. To tell MAR from MNAR we would have to know whether, within a make, the gap depends on the loss value itself, but the hidden values are by definition not in the table. MAR is therefore an assumption justified by how the data were collected, not something the data can confirm.` },

    { id: 'a3-q14', section: 's3', type: 'num', difficulty: 2,
      q: String.raw`<code>cars.dropna()</code> keeps 159 of the 205 cars. How many cars are lost?`,
      answer: 46, tol: 0.5, unit: 'cars',
      explain: String.raw`205 - 159 = 46 (22 %). Worse than the number, the lost cars are not random: the makes <code>alfa-romero</code>, <code>isuzu</code>, <code>mercury</code> and <code>renault</code> disappear entirely because their losses are always missing.` },

    { id: 'a3-q15', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`Why does the notebook <em>drop</em> the four rows without a price instead of imputing the price?`,
      options: [String.raw`The price is the response: an imputed price is a guess, so training on it teaches the model the guess and testing on it measures nothing real`, String.raw`Because the price has too many missing values`, String.raw`Because <code>SimpleImputer</code> cannot fill a float column`, String.raw`Because dropping rows is always better than imputing`],
      answer: 0,
      explain: String.raw`A car without the response can neither train nor test a model of it. Only 4 rows are affected, so little is lost. Dropping is not "always better": for the other columns the notebook imputes, because deleting rows would remove whole makes.` },

    { id: 'a3-q16', section: 's3', type: 'num', difficulty: 2,
      q: String.raw`After dropping the rows without a price there are 201 cars. How many rows does <code>X_test</code> hold for <code>test_size=0.25</code>?`,
      answer: 51, tol: 0.5, unit: 'rows',
      explain: String.raw`201 x 0.25 = 50.25, which scikit-learn rounds up to 51 test rows; the remaining 150 are the training rows.` },

    { id: 'a3-q17', section: 's3', type: 'fill', difficulty: 2,
      q: String.raw`Complete the call so that the split is the same on every run.`,
      code: String.raw`X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, ____=SEED)`,
      answers: ['random_state', 'random_state='],
      explain: String.raw`<code>random_state</code> fixes the shuffle. Without it every run holds out different cars, so results cannot be reproduced.` },

    { id: 'a3-q18', section: 's3', type: 'tf', difficulty: 2,
      q: String.raw`Dropping the rows without a price <em>before</em> <code>train_test_split</code> is a form of data leakage.`,
      answer: false,
      explain: String.raw`The rule looks at each row alone and computes no statistic across rows, so nothing flows between train and test. Leakage needs the fit of a statistic (median, mean, scale, bound, category list) on rows that are later used for judging.` },

    { id: 'a3-q19', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`Which call keeps the order of the rows, as needed for time-ordered data (the test set must be the latest period)?`,
      options: [String.raw`<code>train_test_split(X, y, shuffle=False)</code>`, String.raw`<code>train_test_split(X, y, random_state=0)</code>`, String.raw`<code>train_test_split(X, y, stratify=y)</code>`, String.raw`<code>train_test_split(X, y, test_size=0.5)</code>`],
      answer: 0,
      explain: String.raw`<code>shuffle=False</code> keeps the order. <code>random_state</code> only fixes a <em>shuffle</em>, and <code>stratify</code> keeps class proportions (it needs shuffling).` },

    { id: 'a3-q20', section: 's3', type: 'mc', difficulty: 3,
      q: String.raw`A classification target has 10 % positives. You want the training and the test part each to contain about 10 % positives. Which argument do you add to <code>train_test_split</code>?`,
      options: [String.raw`<code>stratify=y</code>`, String.raw`<code>shuffle=False</code>`, String.raw`<code>random_state=10</code>`, String.raw`<code>test_size=0.1</code>`],
      answer: 0,
      explain: String.raw`<code>stratify=y</code> keeps the class proportions equal in both parts (with 100 rows, 10 % positives and <code>test_size=0.3</code> the 30 test rows hold exactly 3 positives). <code>random_state</code> and <code>test_size</code> do not control the class mix.` },

    { id: 'a3-q21', section: 's3', type: 'order', difficulty: 2,
      q: String.raw`Put the preparation steps in the correct order.`,
      items: [String.raw`Drop the rows without the response`, String.raw`Split into training and test rows`, String.raw`Fit the imputer, encoder and scaler on the training rows`, String.raw`Transform the test rows with what the training rows taught`],
      explain: String.raw`Row-wise cleaning without statistics may come first; every step that learns a statistic must come after the split and be fitted on the training rows only; the test rows are only transformed.` },
    { id: 'a3-q22', section: 's4', type: 'fill', difficulty: 2,
      q: String.raw`<code>price</code>-like columns are skewed and hold outliers. Choose the strategy that is robust to them.`,
      code: String.raw`imp = SimpleImputer(strategy="____").fit(X_train[numeric])`,
      answers: ['median', '"median"'],
      explain: String.raw`The median ignores the tail, so a few huge values do not drag the fill upward. The mean suits roughly symmetric columns; <code>most_frequent</code> suits categories or few-valued counts.` },

    { id: 'a3-q23', section: 's4', type: 'fill', difficulty: 3,
      q: String.raw`Fill both blanks so that the imputer learns only from the training rows.`,
      code: String.raw`imp = SimpleImputer(strategy="median")
X_train_f = imp.____(X_train)
X_test_f = imp.____(X_test)`,
      blanks: [['fit_transform'], ['transform']],
      explain: String.raw`<code>fit_transform</code> learns the medians from the training rows and applies them; <code>transform</code> applies the <em>same</em> training medians to the test rows. Calling <code>fit_transform</code> on the test rows would re-learn the medians from the test rows.` },

    { id: 'a3-q24', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`What does filling the gaps of a column with its mean do to the column?`,
      options: [String.raw`It shrinks the variance (a spike at the mean) and weakens the correlation with other columns`, String.raw`It leaves the mean and the variance unchanged and keeps all correlations`, String.raw`It increases the variance, because new values appear`, String.raw`It makes the column normally distributed`],
      answer: 0,
      explain: String.raw`The mean of the column is preserved, but every filled value sits exactly at the centre, so the spread shrinks and the filled rows no longer follow their relationship to other columns. In the notebook's training rows, with 22 of 150 horsepower values hidden and mean-filled, the SD of horsepower falls from 34.9 to 31.8 and its correlation with engine size from 0.79 to 0.63.` },

    { id: 'a3-q25', section: 's4', type: 'num', difficulty: 3,
      q: String.raw`100 values have a sample standard deviation of 10 among the 80 observed ones. The 20 hidden values are replaced by the observed mean. What is the sample standard deviation (ddof = 1) of the 100 filled values? Two decimals.`,
      answer: 8.93, tol: 0.03, unit: '',
      explain: String.raw`The sum of squared deviations stays the same: \( 79 \cdot 10^2 = 7900 \) (the filled values contribute 0 because they sit at the mean). The denominator grows to 99: \( s^2 = 7900/99 = 79.8 \), \( s = 8.93 \). A 10.7 % shrink.` },

    { id: 'a3-q26', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`In the hide-and-recover test on horsepower the errors were mean 29.4, median 28.2, k nearest neighbours 10.6, iterative 9.1. Why do the model-based imputers win?`,
      options: [String.raw`They use other columns (engine size, weight) that predict horsepower, while the mean and median give every hidden car the same value`, String.raw`They use more training rows than the simple imputers`, String.raw`They remove the outliers first`, String.raw`They look at the test rows`],
      answer: 0,
      explain: String.raw`A single value cannot do better than the spread of the column (about 28 hp). KNN and the iterative imputer exploit the strong relationship of horsepower with engine size and weight and cut the error to about a third.` },

    { id: 'a3-q27', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`Why does the notebook standardize the columns before <code>KNNImputer</code> (the function <code>impute_scaled</code>)?`,
      options: [String.raw`KNN works with distances, so a column in pounds would dominate columns measured in inches`, String.raw`KNNImputer cannot read unscaled numbers`, String.raw`Standardizing removes the missing values`, String.raw`To prevent leakage from the test rows`],
      answer: 0,
      explain: String.raw`Neighbours are found by distance. <code>curb-weight</code> (thousands) would decide who is "near" and <code>bore</code> (about 3) would hardly matter. The scaler ignores NaN, keeps them in place for the imputer, and <code>inverse_transform</code> restores the original units.` },

    { id: 'a3-q28', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`<code>MissingIndicator().fit(X_train[numeric])</code> is fitted on the 15 numeric training columns. Three of them contain gaps in the training rows. How many flag columns does it create?`,
      answer: 3, tol: 0.1, unit: 'flags',
      explain: String.raw`One flag per column that had gaps <em>during fitting</em>: <code>normalized-losses</code>, <code>bore</code>, <code>stroke</code>. The test rows also miss <code>horsepower</code> and <code>peak-rpm</code>, but no flag exists for them, because flags are learned from the training rows only.` },

    { id: 'a3-q29', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`The test rows miss <code>horsepower</code> for two cars, but the training rows never do. A pipeline with <code>IterativeImputer(add_indicator=True)</code> is fitted on the training rows. What happens to those two test cars?`,
      options: [String.raw`Their horsepower is imputed, but there is no horsepower flag column, because flags exist only for columns with gaps during fitting`, String.raw`They raise an error because the training rows had no gaps`, String.raw`A new flag column appears only for the test rows`, String.raw`They are dropped from the test table`],
      answer: 0,
      explain: String.raw`The imputer fits one regression per column that is imputable and the indicator learns its columns in <code>fit</code>. A fitted pipeline never changes its output columns because of new data; the test table keeps the same 46 columns and no gaps.` },

    { id: 'a3-q30', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`<code>IterativeImputer(add_indicator=True)</code> is fitted on 15 numeric columns, of which 3 had gaps in training. How many columns does its output have?`,
      answer: 18, tol: 0.1, unit: 'columns',
      explain: String.raw`The 15 imputed columns plus 3 appended flag columns: 18. The scaler after it scales all 18 (flags included), which is why <code>numeric__</code> contributes 18 of the final 46 columns.` },

    { id: 'a3-q31', section: 's4', type: 'tf', difficulty: 1,
      q: String.raw`<code>IterativeImputer</code> can be imported directly with <code>from sklearn.impute import IterativeImputer</code>; no other import is needed.`,
      answer: false,
      explain: String.raw`It is experimental: <code>from sklearn.experimental import enable_iterative_imputer</code> must be imported first (it looks unused, hence <code># noqa: F401</code>).` },

    { id: 'a3-q32', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`The training column is 1, 2, 3, 4, 100 plus one gap. Which statement about the two imputers is right?`,
      options: [String.raw`The median imputer fills 3.0, the mean imputer fills 22.0, so the mean puts a value larger than 80 % of the data where there is no evidence for it`, String.raw`Both fill 22.0`, String.raw`The median imputer fills 22.0 and the mean imputer 3.0`, String.raw`Both fill 100`],
      answer: 0,
      explain: String.raw`Median of 1, 2, 3, 4, 100 is 3; mean is 110/5 = 22 (checked by running <code>SimpleImputer</code>). The outlier 100 drags the mean, so for skewed columns the median is the robust choice.` },

    { id: 'a3-q33', section: 's5', type: 'mc', difficulty: 1,
      q: String.raw`The bike-rental file has no row for the missing hours. What does <code>rentals.asfreq("h")</code> do?`,
      options: [String.raw`It reindexes to a complete hourly grid and inserts NaN for every absent hour, making the gaps visible`, String.raw`It fills the gaps with zeros`, String.raw`It deletes the hours without rentals`, String.raw`It converts the data to a daily series`],
      answer: 0,
      explain: String.raw`<code>asfreq</code> inserts the missing timestamps (165 of 17,544 hours) with NaN values; only then can <code>interpolate</code>, <code>ffill</code> or <code>fillna</code> act on them.` },

    { id: 'a3-q34', section: 's5', type: 'num', difficulty: 2,
      q: String.raw`An hourly series has the values 10, NaN, NaN, 22. What does <code>interpolate()</code> put in the <em>second</em> gap?`,
      answer: 18, tol: 0.05, unit: '',
      explain: String.raw`The step is (22 - 10)/3 = 4, so the gaps become 14 and 18.` },

    { id: 'a3-q35', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`The values are 10, NaN, NaN, 22, NaN, NaN, NaN, NaN, 30 at consecutive hours. After <code>s.interpolate(limit=2)</code>, how many NaN remain?`,
      answer: 2, tol: 0.1, unit: 'NaN',
      explain: String.raw`The first gap (2 values) is filled completely: 14, 18. In the second gap (4 values) only the first two are filled (23.6, 25.2); the last two stay NaN. <code>limit</code> counts consecutive fills per gap.` },

    { id: 'a3-q36', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`Values 4 at 00:00, NaN at 01:00, 10 at 05:00. What does <code>interpolate(method="time")</code> give at 01:00? One decimal.`,
      answer: 5.2, tol: 0.05, unit: '',
      explain: String.raw`01:00 is 1 hour out of the 5 between 00:00 and 05:00: \( 4 + 6\cdot 1/5 = 5.2 \). The default <code>method="linear"</code> ignores the timestamps and would give 7.0 (the midpoint by position).` },

    { id: 'a3-q37', section: 's5', type: 'mc', difficulty: 2,
      q: String.raw`Most of the missing hours of the bike data fall between 2 and 6 a.m. Which fill is reasonable for them?`,
      options: [String.raw`<code>fillna(0)</code>, because a missing row there most likely means that nobody rented a bike`, String.raw`<code>ffill()</code> from the previous afternoon`, String.raw`Drop the columns that contain them`, String.raw`Fill with the mean rentals of the whole year`],
      answer: 0,
      explain: String.raw`The neighbouring hours count only a few rentals and no row is written when there are none, so the gap means "zero or almost zero". Interpolation or <code>fillna(0)</code> are both defensible for short night gaps; the yearly mean would invent busy hours.` },

    { id: 'a3-q38', section: 's5', type: 'tf', difficulty: 2,
      q: String.raw`Interpolating the whole series with <code>interpolate(method="time")</code> and only then splitting it into an earlier training part and a later test part is safe.`,
      answer: false,
      explain: String.raw`Interpolation uses the next observed value as well. A gap at the end of the training period would be filled with values from the test period (the future): leakage. Split by time first, then fill each part on its own.` },

    { id: 'a3-q39', section: 's5', type: 'fill', difficulty: 2,
      q: String.raw`Fill only the first three hours of every gap, and only between observed values, weighting by the actual time between neighbours.`,
      code: String.raw`short = rentals.interpolate(method="____", limit=3, limit_area="inside")`,
      answers: ['time'],
      explain: String.raw`<code>method="time"</code> weights the line by the time between the neighbours. With <code>limit=3</code> the 165 gaps of the bike data shrink to 74, because the long storm gap stays mostly unfilled.` },

    { id: 'a3-q40', section: 's5', type: 'open', difficulty: 3,
      q: String.raw`The system was shut down for 36 hours by storm Sandy. Why is <code>interpolate(method="time")</code> a bad fill for these hours, and what would you do instead?`,
      model: String.raw`Linear interpolation draws a straight line between the last open hour and the first hour after the closure, so it invents rentals for a system that was closed: the true value was zero (or undefined). It also makes the long gap look as if it were measured. Better: use <code>limit=3</code> so only short gaps are filled and the storm stays visible as missing, or fill it with 0 if the gap means "no rentals", or add an indicator/leave it out of the analysis and say so. The right fill depends on what the gap means.` },
    { id: 'a3-q41', section: 's6', type: 'num', difficulty: 3,
      q: String.raw`The training values of <code>compression-ratio</code> have \( Q_1 = 8.7 \) and \( Q_3 = 9.4 \). What is the upper IQR fence \( Q_3 + 1.5\,\mathrm{IQR} \)? Two decimals.`,
      answer: 10.45, tol: 0.01, unit: '',
      explain: String.raw`IQR = 9.4 - 8.7 = 0.7, so the fence is \( 9.4 + 1.5 \cdot 0.7 = 10.45 \). The lower fence is \( 8.7 - 1.05 = 7.65 \). Every diesel (21 to 23) is above it, and 11 petrol cars with 7.0 to 7.6 fall below the lower one: 29 flagged.` },

    { id: 'a3-q42', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`The IQR rule flags 29 cars in <code>compression-ratio</code> and the rule \( |z|>3 \) flags none. Why does the z-score miss the diesels?`,
      options: [String.raw`The 18 diesels inflate the mean and the standard deviation it divides by (masking): the cut-off 10.44 + 3 x 4.35 = 23.5 lies above the maximum 23`, String.raw`z-scores only work for integer columns`, String.raw`z-scores are computed on the test rows`, String.raw`The diesels are not unusual`],
      answer: 0,
      explain: String.raw`Mean and SD are not robust, so the extremes hide themselves. Quartiles are robust: the IQR is only 0.7, so the fences flag every diesel. The largest |z| is 2.89.` },

    { id: 'a3-q43', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`All diesel cars are flagged by the IQR rule in <code>compression-ratio</code>. What does the notebook do with them, and why?`,
      options: [String.raw`Keeps them: they are correct values (diesels compress air about twice as much) and <code>fuel-type</code> already explains them`, String.raw`Removes them, because every flagged value is an error`, String.raw`Caps them at 10.45`, String.raw`Replaces them with the median and flags them`],
      answer: 0,
      explain: String.raw`A detection rule only flags values for inspection. An outlier is removed only when it is an error; a correct value explained by another column is kept.` },

    { id: 'a3-q44', section: 's6', type: 'num', difficulty: 3,
      q: String.raw`For the values 12, 14, 15, 18, 19, 20, 21, 22, 24, 25, 36, 48 (pandas quartiles \( Q_1 = 17.25 \), \( Q_3 = 24.25 \)) how many values does the IQR rule flag?`,
      answer: 2, tol: 0.1, unit: 'values',
      explain: String.raw`IQR = 7; fences 17.25 - 10.5 = 6.75 and 24.25 + 10.5 = 34.75. The values 36 and 48 are above 34.75; nothing is below 6.75. (The z-rule flags none: the largest z is 2.61.)` },

    { id: 'a3-q45', section: 's6', type: 'fill', difficulty: 2,
      q: String.raw`Cap the test engine sizes at bounds learned from the training rows.`,
      code: String.raw`low, high = X_train["engine-size"].quantile([0.01, 0.99])
capped = X_test["engine-size"].____(low, high)`,
      answers: ['clip'],
      explain: String.raw`<code>Series.clip(lower, upper)</code> replaces values below <code>low</code> or above <code>high</code> with the bounds. With the training bounds (70.0 and 246.24) three test cars change.` },

    { id: 'a3-q46', section: 's6', type: 'tf', difficulty: 2,
      q: String.raw`<code>LocalOutlierFactor(n_neighbors=20).fit_predict(X)</code> can be used to label the rows of a separate test set.`,
      answer: false,
      explain: String.raw`<code>fit_predict</code> only labels the rows it was fitted on. To score new rows use <code>LocalOutlierFactor(novelty=True)</code>, fit on the training rows, and call <code>predict</code> on the new rows.` },

    { id: 'a3-q47', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`What does <code>contamination=0.05</code> mean for <code>IsolationForest</code> on 150 rows?`,
      options: [String.raw`You expect about 5 % of the rows to be outliers; the threshold is set so that about 8 rows are flagged (-1)`, String.raw`5 % of the values are replaced by NaN`, String.raw`The forest has 5 % of the rows as trees`, String.raw`Rows are flagged only if they are 5 % larger than the mean`],
      answer: 0,
      explain: String.raw`It is the assumed share of outliers and fixes the threshold on the anomaly score. It is a choice, not something the method discovers. In the notebook both IsolationForest and LOF flag 8 of 150 rows.` },

    { id: 'a3-q48', section: 's6', type: 'multi', difficulty: 3,
      q: String.raw`In which of these situations should the extreme value be <strong>removed</strong> (or set to missing and imputed)?`,
      options: [String.raw`A typing mistake: a car with 2500 doors`, String.raw`An impossible value: an age of 250 years`, String.raw`A correct value that another column explains (diesel compression ratio)`, String.raw`A genuinely expensive luxury car whose price is part of what the data describe`],
      answer: [0, 1],
      explain: String.raw`Only errors are removed. Correct values are kept; if they would dominate a fit they are capped at training bounds or transformed (log, power transform).` },

    { id: 'a3-q49', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`Which choice is right for capping the engine size of the test rows?`,
      code: String.raw`# A
low, high = X["engine-size"].quantile([0.01, 0.99])
# B
low, high = X_train["engine-size"].quantile([0.01, 0.99])`,
      options: [String.raw`B: the bounds are learned from the training rows and applied to the test rows`, String.raw`A: more rows give more stable bounds`, String.raw`Both are equivalent`, String.raw`Neither: capping needs the test rows only`],
      answer: 0,
      explain: String.raw`A uses the test rows: the 99th percentile becomes 304 instead of 246.2 and the large test cars look ordinary (only 1 of them exceeds it instead of 3). That is leakage.` },

    { id: 'a3-q50', section: 's7', type: 'num', difficulty: 2,
      q: String.raw`The seven nominal labels have 2, 2, 5, 3, 2, 6 and 8 categories in the training rows. How many columns does <code>OneHotEncoder(drop="if_binary")</code> create?`,
      answer: 25, tol: 0.1, unit: 'columns',
      explain: String.raw`Plain one-hot would give 2+2+5+3+2+6+8 = 28. <code>drop="if_binary"</code> keeps one column for each of the three two-category labels, so 28 - 3 = 25 (the first names are <code>fuel-type_gas</code>, <code>aspiration_turbo</code>, <code>body-style_convertible</code>, ...).` },

    { id: 'a3-q51', section: 's7', type: 'num', difficulty: 3,
      q: String.raw`Same seven labels (28 plain one-hot columns). How many columns result with <code>drop="first"</code>?`,
      answer: 21, tol: 0.1, unit: 'columns',
      explain: String.raw`<code>drop="first"</code> drops the first category of <em>every</em> variable: 28 - 7 = 21.` },

    { id: 'a3-q52', section: 's7', type: 'num', difficulty: 2,
      q: String.raw`With <code>OrdinalEncoder(categories=[["two","three","four","five","six","eight","twelve"]])</code> which code does <code>"eight"</code> get?`,
      answer: 5, tol: 0.1, unit: '',
      explain: String.raw`Codes are positions in the list: two 0, three 1, four 2, five 3, six 4, eight 5, twelve 6. Without <code>categories=</code> the words are sorted alphabetically, <code>eight</code> would be 0 and the order would be broken.` },

    { id: 'a3-q53', section: 's7', type: 'fill', difficulty: 3,
      q: String.raw`Encode a column whose categories have the order small &lt; medium &lt; large.`,
      code: String.raw`OrdinalEncoder(____=[["small", "medium", "large"]])`,
      answers: ['categories'],
      explain: String.raw`<code>categories</code> takes one ordered list per column. Otherwise the encoder sorts alphabetically (<code>large</code>, <code>medium</code>, <code>small</code>).` },

    { id: 'a3-q54', section: 's7', type: 'fill', difficulty: 2,
      q: String.raw`A category that never occurred in the training rows must be encoded as a row of zeros instead of raising an error.`,
      code: String.raw`OneHotEncoder(handle_unknown="____", sparse_output=False)`,
      answers: ['ignore'],
      explain: String.raw`<code>handle_unknown="ignore"</code> encodes an unseen category as all zeros. The default <code>"error"</code> raises <code>ValueError: Found unknown categories</code> during <code>transform</code>.` },

    { id: 'a3-q55', section: 's7', type: 'tf', difficulty: 1,
      q: String.raw`It is fine to code the nominal variable <code>body-style</code> as 0, 1, 2, 3, 4 and feed it to a linear model as one column.`,
      answer: false,
      explain: String.raw`The numbers invent an order and distances (wagon "twice" hatchback) that do not exist. Use one-hot encoding for nominal labels.` },

    { id: 'a3-q56', section: 's7', type: 'match', difficulty: 2,
      q: String.raw`Match each variable with the encoding the notebook uses.`,
      pairs: [[String.raw`<code>num-of-doors</code> (two, four)`, 'OrdinalEncoder with explicit categories'], [String.raw`<code>drive-wheels</code> (4wd, fwd, rwd)`, 'OneHotEncoder'], [String.raw`<code>fuel-type</code> (diesel, gas)`, 'OneHotEncoder with drop if_binary (one column)'], [String.raw`<code>make</code> (22 values)`, 'Frequency encoding']],
      explain: String.raw`Ordered counts need their order stated; unordered labels get one 0/1 column per category (one for a binary label); a many-valued label with rare categories gets its training share.` },

    { id: 'a3-q57', section: 's7', type: 'mc', difficulty: 3,
      q: String.raw`The make <code>renault</code> occurs only among the test cars. What does the <code>FrequencyEncoder</code> of the notebook return for it?`,
      options: [String.raw`0, because the make is not in the training shares and <code>.fillna(0)</code> handles it`, String.raw`NaN, which the scaler then removes`, String.raw`An error, because the make is unknown`, String.raw`The share of the make in the test rows`],
      answer: 0,
      explain: String.raw`<code>X[column].map(share)</code> gives NaN for a make that is not in the training table and <code>.fillna(0)</code> turns it into 0. The test rows must never contribute shares.` },

    { id: 'a3-q58', section: 's7', type: 'open', difficulty: 3,
      q: String.raw`Why does the notebook frequency-encode <code>make</code> instead of one-hot encoding it? Name one drawback of frequency encoding.`,
      model: String.raw`<code>make</code> has 22 values and several occur only once or twice. One-hot would add about 22 columns, each holding a handful of cars, which is wasteful and noisy; an unseen make would become all zeros. Frequency encoding gives one numeric column (the share of the training rows) and handles unseen makes with the share 0. Drawback: two different makes with the same share get the same code, so the column says how common a make is, not which make it is, and it only helps if frequency relates to the target.` },
    { id: 'a3-q59', section: 's8', type: 'num', difficulty: 2,
      q: String.raw`<code>compression-ratio</code> in the training rows has median 9, \( Q_1 = 8.7 \), \( Q_3 = 9.4 \). What does <code>RobustScaler</code> give for a diesel car with ratio 23?`,
      answer: 20, tol: 0.1, unit: '',
      explain: String.raw`\( (23 - 9)/0.7 = 20 \). The diesel cars lie far out while the petrol cars are spread around 0.` },

    { id: 'a3-q60', section: 's8', type: 'num', difficulty: 2,
      q: String.raw`The training range of <code>compression-ratio</code> is 7 to 23. What does <code>MinMaxScaler</code> give for the median 9? Three decimals.`,
      answer: 0.125, tol: 0.002, unit: '',
      explain: String.raw`\( (9-7)/(23-7) = 0.125 \). All petrol cars are squeezed into the bottom fifth of [0, 1] because of the diesel maximum.` },

    { id: 'a3-q61', section: 's8', type: 'num', difficulty: 3,
      q: String.raw`A <code>StandardScaler</code> is fitted on the training values 2, 4, 6, 8. What does it return for the test value 10? Three decimals.`,
      answer: 2.236, tol: 0.01, unit: '',
      explain: String.raw`Mean 5, population SD \( \sqrt{5} = 2.236 \) (<code>ddof=0</code>): \( (10-5)/2.236 = 2.236 \). A scaled test value need not lie within the training range.` },

    { id: 'a3-q62', section: 's8', type: 'multi', difficulty: 2,
      q: String.raw`Which of these models need columns on comparable scales?`,
      options: [String.raw`k-nearest neighbours`, String.raw`Ridge or lasso regression`, String.raw`Random forest`, String.raw`Gradient-boosted trees`],
      answer: [0, 1],
      explain: String.raw`Distances (kNN) and penalties on coefficient size (ridge, lasso) depend on units. Trees split one column at a time using only the order of values, so scaling does not matter.` },

    { id: 'a3-q63', section: 's8', type: 'mc', difficulty: 3,
      q: String.raw`Box-Cox on the price gives \( \lambda = -0.66 \) and the skew falls from 1.84 to 0.08. What does the value of \( \lambda \) tell you?`,
      options: [String.raw`The price needs a stronger compression of its right tail than the logarithm (\( \lambda=0 \)), between the logarithm and the reciprocal (\( \lambda=-1 \))`, String.raw`The price is already normal`, String.raw`The price contains negative values`, String.raw`A square root would have been better`],
      answer: 0,
      explain: String.raw`\( \lambda = 1 \) leaves the shape, 0.5 is a square root, 0 the logarithm, -1 the reciprocal. -0.66 lies beyond the logarithm. The logarithm alone only reaches a skew of 0.71. Box-Cox needs strictly positive values; Yeo-Johnson (the default) also accepts zero and negatives.` },

    { id: 'a3-q64', section: 's8', type: 'tf', difficulty: 2,
      q: String.raw`<code>StandardScaler</code>, <code>MinMaxScaler</code> and <code>RobustScaler</code> change the shape of the distribution of a column, like a power transform does.`,
      answer: false,
      explain: String.raw`A scaler only shifts and stretches; a histogram keeps its shape. A power transform (Box-Cox, Yeo-Johnson) changes the shape.` },

    { id: 'a3-q65', section: 's9', type: 'num', difficulty: 2,
      q: String.raw`The prepared table has an 18-column numeric group (15 columns + 3 flags), 2 ordinal columns, 25 one-hot columns and 1 frequency column. How many columns does it have?`,
      answer: 46, tol: 0.1, unit: 'columns',
      explain: String.raw`18 + 2 + 25 + 1 = 46, for both <code>prepared_train</code> (150, 46) and <code>prepared_test</code> (51, 46).` },

    { id: 'a3-q66', section: 's9', type: 'fill', difficulty: 3,
      q: String.raw`Complete the lines so the preparation is learned on the training rows only.`,
      code: String.raw`prepared_train = preparation.____(X_train)
prepared_test = preparation.____(X_test)`,
      blanks: [['fit_transform'], ['transform']],
      explain: String.raw`<code>fit_transform</code> on the training rows, plain <code>transform</code> on the test rows.` },

    { id: 'a3-q67', section: 's9', type: 'mc', difficulty: 3,
      q: String.raw`Which line leaks?`,
      code: String.raw`X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)   # 1
scaler = StandardScaler().fit(X)                                                                # 2
X_train_s = scaler.transform(X_train)                                                           # 3
X_test_s = scaler.transform(X_test)                                                             # 4`,
      options: [String.raw`Line 2: the scaler is fitted on all rows, including the test rows`, String.raw`Line 1: the split comes first`, String.raw`Line 3: transform on the training rows`, String.raw`Line 4: transform on the test rows`],
      answer: 0,
      explain: String.raw`Only the <em>fit</em> learns statistics; here it sees <code>X</code>, so test rows shape the mean and SD. Lines 3 and 4 only apply them. The fix is <code>.fit(X_train)</code>.` },

    { id: 'a3-q68', section: 's9', type: 'num', difficulty: 3,
      q: String.raw`The preparation fitted on the training rows has a 99th percentile of engine size of 246.2. How many of the 51 test cars lie above it?`,
      answer: 3, tol: 0.1, unit: 'cars',
      explain: String.raw`Three test cars (258, 304 and 326 cubic inches). Fitted on all rows the bound rises to 304, and only 1 car lies above it: the test cars look more ordinary.` },

    { id: 'a3-q69', section: 's9', type: 'mc', difficulty: 2,
      q: String.raw`The scaled test columns have standard deviation 1.40 (engine size) when the preparation is fitted on the training rows, and 1.25 when fitted on all rows. What does this show?`,
      options: [String.raw`The leaky preparation makes the test cars look closer to typical, so a result measured on them is judged on easier rows`, String.raw`The leaky preparation is more accurate`, String.raw`The test rows have SD 1 in both cases`, String.raw`Leakage only affects the training rows`],
      answer: 0,
      explain: String.raw`The test cars helped set the mean and scale, so they spread less. New cars would spread as in the honest case (1.40).` },

    { id: 'a3-q70', section: 's9', type: 'multi', difficulty: 2,
      q: String.raw`Which of these are forms of leakage?`,
      options: [String.raw`Fitting a <code>StandardScaler</code> on all rows before the split`, String.raw`Calling <code>fit_transform(X_test)</code> on an imputer`, String.raw`Scaling before cross-validation instead of inside a pipeline`, String.raw`Dropping rows without the response before the split`],
      answer: [0, 1, 2],
      explain: String.raw`The first three let rows that are used for judging shape the fit. Dropping rows by a row-wise rule learns no statistic across rows.` },

    { id: 'a3-q71', section: 's9', type: 'open', difficulty: 3,
      q: String.raw`Explain why a pipeline protects cross-validation from leakage, and what <code>clone</code> is for.`,
      model: String.raw`A pipeline is one object whose <code>fit</code> learns every statistic from the rows it receives. Cross-validation refits the whole pipeline on each training part, so the held-out fold never shapes the imputer, encoder or scaler. If the scaler is applied before cross-validation, every fold's held-out rows have already contributed to the mean and SD. <code>clone</code> copies a step unfitted with the same parameters, so the same preparation can be fitted on different rows (all rows versus training rows, or each fold).` },

    { id: 'a3-q72', section: 's10', type: 'order', difficulty: 2,
      q: String.raw`Order the workflow of the exercise.`,
      items: [String.raw`Read the file with <code>na_values</code>`, String.raw`Find and explain the gaps (mechanisms)`, String.raw`Drop rows without the response and split`, String.raw`Fit imputers, encoders and scalers on the training rows inside one pipeline`, String.raw`Transform the test rows and record each decision`],
      explain: String.raw`Load, understand, split, fit on train, transform test.` },

    { id: 'a3-q73', section: 's10', type: 'match', difficulty: 2,
      q: String.raw`Match each situation with the decision.`,
      pairs: [[String.raw`The response is missing`, 'Drop the row'], [String.raw`A value does not exist (bore of a rotary engine)`, 'Fill and add a flag'], [String.raw`A correct extreme value explained by another column`, 'Keep it'], [String.raw`A column is mostly empty and the absence carries nothing`, 'Drop the column']],
      explain: String.raw`These are the decision tables of the exercise: response rows go, non-existent values are filled and flagged, correct explained outliers stay, mostly empty uninformative columns go.` },

    { id: 'a3-q74', section: 's10', type: 'mc', difficulty: 3,
      q: String.raw`A table has a skewed numeric column with 5 % MAR gaps, strongly related to other columns, and a ridge regression follows. Which preparation is best?`,
      options: [String.raw`Split first, then <code>IterativeImputer(add_indicator=True)</code> followed by a scaler, all fitted on the training rows in a pipeline`, String.raw`<code>dropna()</code> on the whole table, then scale everything`, String.raw`Mean imputation on all rows, then split`, String.raw`Label-encode and skip scaling`],
      answer: 0,
      explain: String.raw`MAR gaps with related columns suit a model-based imputer; the flag keeps the absence visible; ridge needs scaling; and everything is fitted on the training rows only.` },

    { id: 'a3-q75', section: 's10', type: 'open', difficulty: 3,
      q: String.raw`Justify the notebook's treatment of <code>normalized-losses</code> in two or three sentences.`,
      model: String.raw`41 of 205 values (20 %) are missing and the gaps depend on the make (four makes always missing), so they are not MCAR; dropping rows would remove whole makes. The notebook imputes them with the iterative imputer using the other columns, and adds a missingness flag because the absence itself carries information and whether it is MNAR cannot be checked. Everything is fitted on the training rows.` }
  ],

  flashcards: [
    { section: 's1', front: String.raw`Why <code>na_values="?"</code> in <code>read_csv</code>?`, back: String.raw`Otherwise every column with a <code>?</code> is read as text. <code>na_values</code> turns the placeholders into NaN.` },
    { section: 's1', front: String.raw`Name three disguises of missing values.`, back: String.raw`<code>"?"</code> or "N/A" strings, sentinel numbers (-999, 9999), impossible zeros. <code>isna()</code> does not see them.` },
    { section: 's1', front: String.raw`How can <code>describe()</code> reveal gaps and skew?`, back: String.raw`count below the row count = gaps; mean far from median = skew; max far above Q3 = extreme group.` },
    { section: 's2', front: String.raw`MCAR`, back: String.raw`The chance of a gap depends on nothing. Observed values are a fair sample.` },
    { section: 's2', front: String.raw`MAR`, back: String.raw`The chance of a gap depends on other <em>observed</em> columns. A model using them can fill it.` },
    { section: 's2', front: String.raw`MNAR`, back: String.raw`The chance of a gap depends on the missing value itself. Every imputation is biased.` },
    { section: 's2', front: String.raw`Can the table prove MAR?`, back: String.raw`No. It can rule out MCAR (gap rates differ by group) but MAR vs MNAR needs the hidden values.` },
    { section: 's2', front: String.raw`Test whether gaps depend on another column`, back: String.raw`<code>df["x"].isna().groupby(df["g"]).mean()</code>: the mean of booleans is the share missing.` },
    { section: 's2', front: String.raw`Simulation: observed horsepower mean under MCAR / MAR / MNAR`, back: String.raw`104.9 / 86.6 / 83.6 against the true 104.3.` },
    { section: 's3', front: String.raw`What did <code>cars.dropna()</code> cost?`, back: String.raw`46 of 205 rows (159 kept) and four whole makes. <code>dropna(axis=1)</code> loses 7 columns including the price.` },
    { section: 's3', front: String.raw`What is done with missing responses?`, back: String.raw`Rows are dropped (<code>dropna(subset=["price"])</code>): never impute the target.` },
    { section: 's3', front: String.raw`Why split before preparing?`, back: String.raw`Every step learns statistics; the test rows must stay unseen, otherwise the test score is optimistic (leakage).` },
    { section: 's3', front: String.raw`<code>train_test_split</code> arguments`, back: String.raw`<code>test_size</code> fraction, <code>random_state</code> reproducible shuffle, <code>shuffle=False</code> for time order, <code>stratify=y</code> class proportions.` },
    { section: 's4', front: String.raw`<code>SimpleImputer</code> strategies`, back: String.raw`median (skewed), mean (symmetric), most_frequent (categories), constant + fill_value (gap with meaning).` },
    { section: 's4', front: String.raw`Effect of mean imputation`, back: String.raw`Spike at the mean: variance shrinks, correlation with other columns weakens.` },
    { section: 's4', front: String.raw`Hide-and-recover`, back: String.raw`Hide known values, impute, compare with the truth by mean absolute error. Horsepower: mean 29.4, median 28.2, KNN 10.6, iterative 9.1.` },
    { section: 's4', front: String.raw`How does <code>IterativeImputer</code> work?`, back: String.raw`Fill with the mean, then regress each gappy column on the others in rounds (default BayesianRidge). Needs <code>enable_iterative_imputer</code>.` },
    { section: 's4', front: String.raw`<code>KNNImputer</code> requirement`, back: String.raw`Distances: scale the columns first (the notebook standardizes, imputes, inverts).` },
    { section: 's4', front: String.raw`<code>MissingIndicator</code> / <code>add_indicator=True</code>`, back: String.raw`One 0/1 flag per column that had gaps during <em>fit</em>; test-only gaps get no flag.` },
    { section: 's5', front: String.raw`What does <code>asfreq("h")</code> do?`, back: String.raw`Reindexes to a full hourly grid with NaN for absent hours (165 of 17,544).` },
    { section: 's5', front: String.raw`<code>interpolate(method="time", limit=3, limit_area="inside")</code>`, back: String.raw`Time-weighted line; fills at most 3 consecutive gaps, only between observed values.` },
    { section: 's5', front: String.raw`Which fill when a missing hour means no rentals?`, back: String.raw`<code>fillna(0)</code>. For a quantity constant until it changes: <code>ffill</code>/<code>bfill</code>.` },
    { section: 's5', front: String.raw`Interpolation pitfall in splits`, back: String.raw`Never interpolate across the train/test boundary: the past would be filled with future values.` },
    { section: 's6', front: String.raw`IQR rule`, back: String.raw`Flag values outside \( [Q_1-1.5\,IQR,\ Q_3+1.5\,IQR] \). Robust, suits skewed columns.` },
    { section: 's6', front: String.raw`z-score rule and its weakness`, back: String.raw`\( |z|>3 \). Extremes inflate mean and SD (masking): 0 diesels flagged.` },
    { section: 's6', front: String.raw`Compression ratio numbers`, back: String.raw`Q1 8.7, Q3 9.4, fences 7.65 / 10.45; 29 flagged by IQR (18 diesel, 11 gas), 0 by z.` },
    { section: 's6', front: String.raw`When to remove an outlier?`, back: String.raw`Only when it is an error. Otherwise keep, cap at training bounds, or transform.` },
    { section: 's6', front: String.raw`IsolationForest vs LOF`, back: String.raw`Both multi-column, return -1 for outliers. Isolation: quick isolation by random splits. LOF: local density; <code>novelty=True</code> to score new rows.` },
    { section: 's7', front: String.raw`Encoding by kind of variable`, back: String.raw`Ordinal: OrdinalEncoder with explicit order. Nominal: OneHotEncoder. Many rare categories: frequency encoding.` },
    { section: 's7', front: String.raw`Why pass <code>categories=</code> to OrdinalEncoder?`, back: String.raw`Default is alphabetical (eight before four). Explicit order also covers unseen ones such as twelve.` },
    { section: 's7', front: String.raw`One-hot columns for the seven labels`, back: String.raw`28 plain, 25 with <code>drop="if_binary"</code>, 21 with <code>drop="first"</code>.` },
    { section: 's7', front: String.raw`<code>handle_unknown="ignore"</code>`, back: String.raw`An unseen category becomes a row of zeros instead of an error.` },
    { section: 's8', front: String.raw`Three scalers`, back: String.raw`Standard: mean 0, SD 1. MinMax: [0, 1] (one outlier squeezes the rest). Robust: median 0, IQR 1.` },
    { section: 's8', front: String.raw`Box-Cox vs Yeo-Johnson`, back: String.raw`Box-Cox needs positive values; Yeo-Johnson (default) also zero and negative. Price: lambda -0.66, skew 1.84 to 0.08.` },
    { section: 's8', front: String.raw`Which models need scaling?`, back: String.raw`kNN, SVM, k-means, penalised regression, PCA, neural nets. Not trees or forests.` },
    { section: 's9', front: String.raw`<code>ColumnTransformer</code>`, back: String.raw`List of (name, transformer, columns); <code>remainder="drop"</code> default or <code>"passthrough"</code>.` },
    { section: 's9', front: String.raw`Size of the prepared table`, back: String.raw`25 columns become 46: 18 numeric (15 + 3 flags), 2 ordinal, 25 one-hot, 1 frequency; no gaps.` },
    { section: 's9', front: String.raw`Leakage numbers`, back: String.raw`Engine-size SD 41.4 vs 37.0; 99th percentile 304 vs 246.2; test-set scaled SD 1.25 vs 1.40.` },
    { section: 's9', front: String.raw`Fit and transform calls`, back: String.raw`fit/fit_transform: training rows only. transform: any rows. clone: unfitted copy.` }
  ],

  glossary: [
    { term: 'Disguised missing value', section: 's1', def: String.raw`A missing value not written as NaN (a "?", "N/A", or a sentinel like -999). Found through dtypes, describe, value_counts; fixed with <code>na_values</code>.` },
    { term: 'na_values', section: 's1', def: String.raw`Argument of <code>read_csv</code> listing the strings or numbers to read as NaN.` },
    { term: 'MCAR', section: 's2', def: String.raw`Missing completely at random: the chance of a gap depends on nothing.` },
    { term: 'MAR', section: 's2', def: String.raw`Missing at random: the chance of a gap depends on other observed columns.` },
    { term: 'MNAR', section: 's2', def: String.raw`Missing not at random: the chance of a gap depends on the missing value itself.` },
    { term: 'Structural missing value', section: 's2', def: String.raw`A value that does not exist, such as the bore of a rotary engine.` },
    { term: 'Listwise deletion', section: 's3', def: String.raw`Dropping every row with any gap (<code>dropna()</code>), also called complete-case analysis.` },
    { term: 'Response', section: 's3', def: String.raw`The column to predict (price); rows without it are dropped, never imputed.` },
    { term: 'train_test_split', section: 's3', def: String.raw`Shuffles and splits rows into training and test parts; arguments <code>test_size</code>, <code>random_state</code>, <code>shuffle</code>, <code>stratify</code>.` },
    { term: 'Stratified split', section: 's3', def: String.raw`A split that keeps class proportions equal in both parts (<code>stratify=y</code>).` },
    { term: 'Data leakage', section: 's9', def: String.raw`Information from the rows a result is judged on enters the fitting, making the result optimistic.` },
    { term: 'SimpleImputer', section: 's4', def: String.raw`Fills each column with one learned value: mean, median, most frequent or constant.` },
    { term: 'KNNImputer', section: 's4', def: String.raw`Fills a gap with the mean of the k nearest rows; needs comparable scales.` },
    { term: 'IterativeImputer', section: 's4', def: String.raw`Predicts each gappy column from the others with a regression, in rounds (MICE style); experimental.` },
    { term: 'Missingness indicator', section: 's4', def: String.raw`A 0/1 column marking imputed cells; <code>MissingIndicator</code> or <code>add_indicator=True</code>.` },
    { term: 'Hide and recover', section: 's4', def: String.raw`Evaluating an imputer by hiding known values and comparing the fills with the truth.` },
    { term: 'asfreq', section: 's5', def: String.raw`Reindexes a series to a regular frequency, inserting NaN for absent steps.` },
    { term: 'Interpolation', section: 's5', def: String.raw`Filling a gap from its neighbours in time, e.g. a straight line; <code>method="time"</code> weights by timestamps.` },
    { term: 'Forward fill / backward fill', section: 's5', def: String.raw`<code>ffill</code> carries the last value forward, <code>bfill</code> the next backward.` },
    { term: 'Outlier', section: 's6', def: String.raw`A value far from the rest; a flag for inspection, not a verdict.` },
    { term: 'IQR rule', section: 's6', def: String.raw`Outlier if outside \( Q_1-1.5\,IQR \) and \( Q_3+1.5\,IQR \) (Tukey fences).` },
    { term: 'z-score', section: 's6', def: String.raw`\( (x-\bar{x})/s \); the rule flags \( |z|>3 \). Affected by masking.` },
    { term: 'Masking', section: 's6', def: String.raw`Outliers inflating the mean and SD so that a z-score cannot flag them.` },
    { term: 'Isolation Forest', section: 's6', def: String.raw`Outlier model that isolates rows with random splits; short paths mean outliers; -1 for outliers.` },
    { term: 'Local Outlier Factor', section: 's6', def: String.raw`Outlier model comparing a row's local density with that of its neighbours.` },
    { term: 'Contamination', section: 's6', def: String.raw`The assumed share of outliers; sets the flagging threshold.` },
    { term: 'Capping (winsorizing)', section: 's6', def: String.raw`Replacing values beyond a bound with the bound, using <code>clip</code> and training-set bounds.` },
    { term: 'OrdinalEncoder', section: 's7', def: String.raw`Maps categories to 0, 1, 2 ... in an order passed through <code>categories=</code>.` },
    { term: 'OneHotEncoder', section: 's7', def: String.raw`One 0/1 column per category; <code>handle_unknown</code>, <code>drop</code>, <code>sparse_output</code>.` },
    { term: 'Frequency encoding', section: 's7', def: String.raw`Replacing a category by its share of the training rows.` },
    { term: 'StandardScaler', section: 's8', def: String.raw`Subtracts the mean and divides by the SD.` },
    { term: 'MinMaxScaler', section: 's8', def: String.raw`Maps the training range to [0, 1].` },
    { term: 'RobustScaler', section: 's8', def: String.raw`Subtracts the median and divides by the IQR.` },
    { term: 'PowerTransformer', section: 's8', def: String.raw`Finds the power that makes a column closest to normal: Box-Cox (positive) or Yeo-Johnson (default).` },
    { term: 'Box-Cox lambda', section: 's8', def: String.raw`The fitted power; 0 means the logarithm, -1 the reciprocal.` },
    { term: 'ColumnTransformer', section: 's9', def: String.raw`Applies a chain of steps to each group of columns; <code>remainder</code> handles the rest.` },
    { term: 'Pipeline', section: 's9', def: String.raw`Chains steps (<code>make_pipeline</code>) into one object fitted on the rows it is given.` },
    { term: 'set_output(transform="pandas")', section: 's9', def: String.raw`Makes a transformer return a DataFrame with named columns.` },
    { term: 'clone', section: 's9', def: String.raw`Copies an estimator unfitted, to fit it on other rows.` },
    { term: 'Fitted attribute', section: 's9', def: String.raw`An attribute with a trailing underscore (<code>mean_</code>, <code>statistics_</code>) learned in <code>fit</code>.` }
  ],

  cheats: [
    { title: 'Missingness', html: String.raw`<table class="tbl compact"><thead><tr><th></th><th>Depends on</th><th>Effect</th></tr></thead><tbody><tr><td>MCAR</td><td>nothing</td><td>unbiased</td></tr><tr><td>MAR</td><td>observed columns</td><td>model-based fill</td></tr><tr><td>MNAR</td><td>the value</td><td>biased; flag</td></tr></tbody></table><ul><li>Table rules out MCAR, never proves MAR.</li><li><code>df.isna().groupby(df["g"]).mean()</code></li></ul>` },
    { title: 'Reading and counting gaps', html: String.raw`<pre class="code"><code>pd.read_csv(f, na_values=["?", -999])
df.isna().sum()      # count
df.isna().mean()     # share
df.dropna(subset=["price"])</code></pre>` },
    { title: 'Split', html: String.raw`<pre class="code"><code>train_test_split(X, y, test_size=0.25,
                 random_state=SEED)  # 201 -> 150 / 51
# shuffle=False for time, stratify=y for classes</code></pre>` },
    { title: 'Imputers', html: String.raw`<pre class="code"><code>SimpleImputer(strategy="median")   # skewed
SimpleImputer(strategy="most_frequent")
KNNImputer(n_neighbors=5)          # scale first
IterativeImputer(max_iter=20, random_state=SEED,
                 add_indicator=True)  # +flags</code></pre><ul><li>fit_transform on train, transform on test.</li><li>Mean fill shrinks variance.</li></ul>` },
    { title: 'Time series fills', html: String.raw`<pre class="code"><code>s.asfreq("h")
s.interpolate(method="time", limit=3,
              limit_area="inside")
s.ffill(); s.bfill(); s.fillna(0)</code></pre>` },
    { title: 'Outlier rules', html: String.raw`<ul><li>IQR: \( Q_1-1.5\,IQR \), \( Q_3+1.5\,IQR \)</li><li>z: \( |z|>3 \), masked by outliers</li><li>IsolationForest / LOF: -1 = outlier</li><li><code>s.clip(low, high)</code> with training bounds</li><li>Remove only errors.</li></ul>` },
    { title: 'Encoders', html: String.raw`<pre class="code"><code>OrdinalEncoder(categories=[[...ordered...]])
OneHotEncoder(handle_unknown="ignore",
              drop="if_binary", sparse_output=False)
# frequency: share of training rows, unseen -> 0</code></pre><ul><li>28 plain / 25 if_binary / 21 first.</li></ul>` },
    { title: 'Scalers', html: String.raw`<table class="tbl compact"><tbody><tr><td>Standard</td><td>(x - mean)/SD</td></tr><tr><td>MinMax</td><td>(x - min)/(max - min)</td></tr><tr><td>Robust</td><td>(x - median)/IQR</td></tr></tbody></table><ul><li>PowerTransformer: box-cox (&gt;0), yeo-johnson.</li><li>Trees need no scaling.</li></ul>` },
    { title: 'Pipeline', html: String.raw`<pre class="code"><code>prep = ColumnTransformer([
  ("num", make_pipeline(IterativeImputer(), StandardScaler()), num),
  ("nom", OneHotEncoder(...), nom)
]).set_output(transform="pandas")
prep.fit_transform(X_train); prep.transform(X_test)
prep.named_transformers_["num"][-1].mean_</code></pre>` },
    { title: 'Leakage checklist', html: String.raw`<ul><li>Fit on all rows before split.</li><li><code>fit_transform</code> on test.</li><li>Bounds, categories, shares from all rows.</li><li>Scaling before cross-validation.</li><li>Interpolating across a time split.</li><li>Not a leak: dropping rows without the response.</li></ul><p>Measured: SD 41.4 vs 37.0; bound 304 vs 246.2.</p>` },
    { title: 'Key numbers', html: String.raw`<ul><li>205 cars, 59 gaps; dropna keeps 159; price drop 201; split 150/51.</li><li>Errors: 29.4 / 28.2 / 10.6 / 9.1.</li><li>Bike: 165 gaps, 98 at night, 74 after limit=3.</li><li>Prepared table 150x46, 51x46.</li></ul>` }
  ]
};
