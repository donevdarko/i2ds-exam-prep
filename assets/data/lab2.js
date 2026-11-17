/* Laboratory exercise 2: Taxi rides. Every string is written with String.raw so that LaTeX survives. */
window.VNP_DATA = window.VNP_DATA || {};
window.VNP_DATA.lab2 = {
  sections: [
    { id: 's1', title: 'The scenario, the data and what the lab tests' },
    { id: 's2', title: 'Task 1: the gaps' },
    { id: 's3', title: 'Task 2: the split and the fills' },
    { id: 's4', title: 'Task 3: outliers' },
    { id: 's5', title: 'Task 4: encoding and scaling' },
    { id: 's6', title: 'Task 5: one pipeline and leakage' },
    { id: 's7', title: 'Patterns to remember' }
  ],

  questions: [
    /* ---------- s1: scenario and data ---------- */
    { id: 'lab2-q01', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`You read <code>rides.csv</code> with a plain <code>pd.read_csv("data/rides.csv")</code>, without <code>na_values</code>. What goes wrong?`,
      options: [
        String.raw`<code>fare</code>, <code>wait_min</code>, <code>fuel_surcharge</code> and <code>rating</code> are read as text columns, <code>isna()</code> finds no gaps in them, and <code>n.a.</code> looks like a fourth payment method`,
        String.raw`<code>read_csv</code> raises a <code>ValueError</code> because of the text in numeric columns`,
        String.raw`pandas turns <code>n.a.</code> into <code>NaN</code> automatically, so nothing goes wrong`,
        String.raw`Only <code>payment</code> is affected; the numeric columns are parsed correctly`],
      answer: 0,
      explain: String.raw`<code>n.a.</code> is not among the strings pandas treats as missing by default, so any column that contains it keeps its values as text. Nothing is raised, which is what makes the mistake dangerous: the gaps are simply invisible to <code>isna()</code> and <code>n.a.</code> becomes a "category" in <code>payment</code>.` },

    { id: 'lab2-q02', section: 's1', type: 'match', difficulty: 1,
      q: String.raw`Match each column of <code>rides.csv</code> to its role.`,
      pairs: [[String.raw`<code>ride_id</code>`, 'Identifier, not a feature'], [String.raw`<code>traffic</code>`, 'Ordinal label'], [String.raw`<code>pickup_area</code>`, 'Nominal label with many levels'], [String.raw`<code>rating</code>`, 'Response that the model predicts']],
      explain: String.raw`An identifier only numbers the rides. <code>traffic</code> runs light, moderate, heavy, standstill (ordered). <code>pickup_area</code> has 26 unordered areas, many of them rare. <code>rating</code> is what the later model will predict.` },

    { id: 'lab2-q03', section: 's1', type: 'tf', difficulty: 1,
      q: String.raw`The <code>rating</code> is one of the features that the later model uses, so its gaps are filled like any other column.`,
      answer: false,
      explain: String.raw`The rating is the <em>response</em>. A ride without it gives the model nothing to learn from and cannot be scored; filling it would mean the model learns your guess. Rides without a rating are dropped (1.3).` },

    { id: 'lab2-q04', section: 's1', type: 'num', difficulty: 2,
      q: String.raw`After reading with <code>na_values="n.a."</code>, how many missing values does <code>rides.csv</code> hold in total (all columns)? Gaps per column: payment 20, fare 67, wait_min 26, fuel_surcharge 51, rating 8.`,
      answer: 172, tol: 0, unit: 'values',
      explain: String.raw`\( 20 + 67 + 26 + 51 + 8 = 172 \). Note that 172 <em>values</em> are not 172 <em>rides</em>: most rides have at most one gap, and 150 rides have at least one.` },

    { id: 'lab2-q05', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`Why does the lab leave <code>ride_id</code> and <code>ride_date</code> out of the prepared table?`,
      options: [
        String.raw`The identifier carries no information about a ride, and the date has already served to split the rides`,
        String.raw`Both columns contain missing values that cannot be filled`,
        String.raw`Dates and identifiers cannot be stored as numbers`,
        String.raw`The model is not allowed to use any column that was used in a comparison`],
      answer: 0,
      explain: String.raw`Neither column has gaps and both could be numbers; the reasons are about meaning. An id would let a model memorise "later rides" and the date was the split rule itself.` },

    /* ---------- s2: Task 1 ---------- */
    { id: 'lab2-q06', section: 's2', type: 'fill', difficulty: 1,
      q: String.raw`Complete the call of task 1.1 so that every <code>n.a.</code> becomes a missing value.`,
      code: String.raw`df = pd.read_csv(DATA / "rides.csv", ____="n.a.")`,
      answers: ['na_values'],
      explain: String.raw`<code>na_values</code> lists the extra strings to read as <code>NaN</code>. (<code>keep_default_na</code> controls the default list; it does not name a new marker.)` },

    { id: 'lab2-q07', section: 's2', type: 'num', difficulty: 2,
      q: String.raw`How many of the 400 rides would remain after <code>df.dropna()</code>?`,
      code: String.raw`complete = df.dropna()
len(complete)`,
      answer: 250, tol: 0, unit: 'rides',
      explain: String.raw`Each column removes different rides (they rarely coincide), so together the five columns remove 150 rides and 250 remain (62.5%).` },

    { id: 'lab2-q08', section: 's2', type: 'mc', difficulty: 2,
      q: String.raw`37% of the street-hail rides have no fare, against 2% of the app and phone rides, and the chi-squared test gives \(p < 0.0001\). Which mechanism is this?`,
      options: [
        String.raw`MAR: the chance of a gap depends on an observed column (the booking channel)`,
        String.raw`MCAR: the gaps are spread at random over all rides`,
        String.raw`MNAR: the gaps depend on the fare itself, which we can test directly`,
        String.raw`The value does not exist for street hails`],
      answer: 0,
      explain: String.raw`The gap depends on a column we observe, so it is missing at random (MAR) and can be predicted from other columns. It is not "does not exist": 63% of the hailed rides do have a fare, and it is a tendency, not a rule. MNAR could not be shown by such a test, since it depends on the unobserved value.` },

    { id: 'lab2-q09', section: 's2', type: 'mc', difficulty: 2,
      q: String.raw`All 51 electric cars have no <code>fuel_surcharge</code> and no sedan or minivan lacks it. Which treatment follows?`,
      options: [
        String.raw`The value does not exist: fill with the constant 0, no extra indicator (<code>vehicle_electric</code> already records it)`,
        String.raw`MAR: predict the surcharge from the other columns with <code>IterativeImputer</code>`,
        String.raw`MCAR: fill with the median surcharge (30 den)`,
        String.raw`Drop the 51 rides, because they cannot be filled`],
      answer: 0,
      explain: String.raw`An electric car burns no fuel, so the true surcharge is 0, not an unknown number. The median would invent a charge, a model fill would learn a fake relationship, and dropping the rides would remove every electric car from the training data.` },

    { id: 'lab2-q10', section: 's2', type: 'tf', difficulty: 2,
      q: String.raw`The gaps of <code>wait_min</code> have \(p = 0.016\) against <code>duration_min</code>. With 12 comparisons at the 5% level this proves that the gaps depend on the duration.`,
      answer: false,
      explain: String.raw`With 12 tests you expect a false alarm about every twentieth test. The Bonferroni threshold is \(0.05/12 \approx 0.004\), and 0.016 is above it, so the wait gaps are treated as showing no pattern.` },

    { id: 'lab2-q11', section: 's2', type: 'num', difficulty: 2,
      q: String.raw`Each gap column is compared with 12 other columns at the 5% level. What is the Bonferroni threshold for one p-value (three decimals)?`,
      answer: 0.004, tol: 0.0003,
      explain: String.raw`\( 0.05 / 12 = 0.00417 \approx 0.004 \). A p-value counts as evidence only if it is below it.` },

    { id: 'lab2-q12', section: 's2', type: 'num', difficulty: 3,
      q: String.raw`Of the 250 rides left by listwise deletion, 82 are street hails. What share of the complete rides is that, in percent (one decimal)? Compare with 42.5% before.`,
      answer: 32.8, tol: 0.1, unit: '%',
      explain: String.raw`\( 82/250 = 0.328 \). Street hails fall from 42.5% to 32.8% because deletion removes 52% of the hailed rides (82 of 170 survive) but only 27% of the other rides.` },

    { id: 'lab2-q13', section: 's2', type: 'multi', difficulty: 2,
      q: String.raw`Which reasons justify dropping the 8 rides without a rating, while the gaps in the features are filled?`,
      options: [
        String.raw`The rating is what the model predicts, so a ride without it has nothing to learn from`,
        String.raw`A filled rating would be an invented answer that the model then learns`,
        String.raw`The rating gaps are MAR, so deleting them is safe`,
        String.raw`Eight rides are so few that it does not matter what we do`],
      answer: [0, 1],
      explain: String.raw`The first two are the real reasons: a target must be observed. The rating gaps show no reliable pattern (not MAR), and "few rows" is not an argument. The same reasoning would not allow dropping feature gaps, because that removes 150 rides and distorts the channel mix.` },

    { id: 'lab2-q14', section: 's2', type: 'mc', difficulty: 2,
      q: String.raw`What does this line show?`,
      code: String.raw`df["fare"].isna().groupby(df["booking_channel"]).mean()`,
      options: [
        String.raw`The share of rides with a missing fare in each booking channel`,
        String.raw`The number of missing fares in each booking channel`,
        String.raw`The mean fare of each channel after dropping the gaps`,
        String.raw`The p-value of a test of fare against channel`],
      answer: 0,
      explain: String.raw`<code>isna()</code> gives True/False per ride; the mean of a Boolean series is the share of True. Grouped by channel it is 0.018, 0.018 and 0.369 for app, phone and street hail. (The <em>count</em> would be <code>.sum()</code>.)` },

    { id: 'lab2-q15', section: 's2', type: 'open', difficulty: 3,
      q: String.raw`Explain in three or four sentences why the lab fills the gaps in the features but drops the rides without a rating. Use the numbers of task 1.3.`,
      model: String.raw`Dropping every ride with any gap (<code>dropna</code>) leaves only 250 of 400 rides, and it is uneven: the fare gaps depend on the booking channel, so street hails fall from 42.5% to 32.8% of the rides (only 82 of 170 survive). A model trained on that would learn about a population with too few street hails. So the feature gaps are filled, each in the way its mechanism calls for. The rating is the target: a ride without it teaches the model nothing and cannot be scored, and filling it would make the model learn our guess. Those 8 rides are the only deletion, leaving 392 rides.` },

    /* ---------- s3: Task 2 ---------- */
    { id: 'lab2-q16', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`Why are the test rides the rides from 1 August 2026 on, rather than a random quarter of the rides?`,
      options: [
        String.raw`The model will predict future rides, so the honest test is on the latest rides; a random split would mix the same weeks into both parts`,
        String.raw`A random split cannot be reproduced`,
        String.raw`Later rides have fewer missing values`,
        String.raw`The date column is needed as a feature in the test table`],
      answer: 0,
      explain: String.raw`A time split imitates use: fit on the past, evaluate on the future. A random split is reproducible with a seed and says nothing about the number of gaps; the date is not even a feature here.` },

    { id: 'lab2-q17', section: 's3', type: 'num', difficulty: 1,
      q: String.raw`After dropping the 8 unrated rides, how many training rides (before 1 August 2026) are there?`,
      code: String.raw`test_rides = pd.to_datetime(df["ride_date"]) >= "2026-08-01"
len(X_train), len(X_test)   # the first number`,
      answer: 294, tol: 0, unit: 'rides',
      explain: String.raw`392 rides remain after the drop; 98 of them are from 1 August on, so 294 are training rides (about 75%).` },

    { id: 'lab2-q18', section: 's3', type: 'fill', difficulty: 2,
      q: String.raw`The waiting time is right-skewed and its gaps follow no pattern. Complete the single-value fill.`,
      code: String.raw`SimpleImputer(strategy="____").fit(X_train[["wait_min"]])`,
      answers: ['median'],
      explain: String.raw`The median (5.0 minutes here) is more typical of a skewed column than the mean, which the long waits pull up (5.4).` },

    { id: 'lab2-q19', section: 's3', type: 'tf', difficulty: 2,
      q: String.raw`A <code>MissingIndicator</code> column should be added for <code>fuel_surcharge</code>, because its gaps carry information.`,
      answer: false,
      explain: String.raw`They do carry information, but exactly the same information as the one-hot column <code>vehicle_electric</code> (gap = electric car). The indicator would repeat it word for word. The fare indicator is different: its information is not held elsewhere.` },

    { id: 'lab2-q20', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`Which fill recovered the hidden fares best, and by how much (mean absolute error)?`,
      options: [
        String.raw`Iterative imputation, 77 denars (median 228, five neighbours 111)`,
        String.raw`The median, 228 denars (the others are worse because they overfit)`,
        String.raw`Five nearest neighbours, 111 denars`,
        String.raw`All three are within a few denars of each other`],
      answer: 0,
      explain: String.raw`The median ignores the ride; the other two use distance and duration, from which a taximeter fare is built, and are two to three times closer. The iterative fill is closest overall.` },

    { id: 'lab2-q21', section: 's3', type: 'num', difficulty: 2,
      q: String.raw`How many training fares were hidden (known fare, <code>ride_id % 5 == 0</code>)?`,
      answer: 48, tol: 0, unit: 'fares',
      explain: String.raw`Of the training rides with a known fare, 48 have an identifier divisible by 5. They are hidden, filled back and compared with the truth.` },

    { id: 'lab2-q22', section: 's3', type: 'mc', difficulty: 3,
      q: String.raw`The nearest-neighbour fill gave ride 84045 (true fare 270) a fare of 954 denars. What is the cause?`,
      options: [
        String.raw`Its recorded distance is the 460 km meter error, so its "most similar" rides are long rides`,
        String.raw`The neighbours were found on unstandardized columns`,
        String.raw`Ride 84045 is an intercity ride`,
        String.raw`The seed 2026 was not set`],
      answer: 0,
      explain: String.raw`In this ride the distance is wrong (a city ride recorded as 460 km in 13 minutes), which moves it next to genuine long rides. The columns <em>were</em> standardized, the ride is a city ride, and <code>KNNImputer</code> has no random seed. Lesson: an unexplained outlier damages a model-based fill, so repair it first.` },

    { id: 'lab2-q23', section: 's3', type: 'fill', difficulty: 3,
      q: String.raw`The nearest neighbours must be judged on standardized columns, but the fill must come back in denars. Complete the helper.`,
      code: String.raw`def impute_scaled(imputer, frame):
    scaler = StandardScaler().fit(frame)
    return scaler.____(imputer.fit_transform(scaler.transform(frame)))`,
      answers: ['inverse_transform'],
      explain: String.raw`<code>inverse_transform</code> undoes the standardization, so the filled fare is in denars again and can be compared with the true fare.` },

    { id: 'lab2-q24', section: 's3', type: 'num', difficulty: 2,
      q: String.raw`<code>daily_rides</code> has 151 rows, but 1 March to 27 August 2026 spans 180 days. How many days are missing before any fill?`,
      answer: 29, tol: 0, unit: 'days',
      explain: String.raw`\( 180 - 151 = 29 \). They are invisible in the raw table; <code>asfreq("D")</code> adds them as <code>NaN</code> rows so that they can be counted.` },

    { id: 'lab2-q25', section: 's3', type: 'num', difficulty: 3,
      q: String.raw`There are nine gaps; the longest is 14 days (from 25 May), the other eight are 1 to 3 days long. After <code>interpolate(method="time", limit=3, limit_area="inside")</code>, how many days stay missing?`,
      answer: 11, tol: 0, unit: 'days',
      explain: String.raw`All short gaps are filled completely (at most 3 days). The long gap is filled for its first 3 days only, so \( 14 - 3 = 11 \) days stay missing. The 11 are the honest "we do not know".` },

    { id: 'lab2-q26', section: 's3', type: 'fill', difficulty: 2,
      q: String.raw`Fill only between two recorded days, never before the first or after the last.`,
      code: String.raw`counts.interpolate(method="time", limit=3, limit_area="____")`,
      answers: ['inside'],
      explain: String.raw`<code>limit_area="inside"</code> fills only gaps that have a recorded value on both sides. Without it, a trailing gap would be filled by repeating the last value.` },

    { id: 'lab2-q27', section: 's3', type: 'mc', difficulty: 3,
      q: String.raw`What does this cell print?`,
      code: String.raw`x = pd.Series([np.nan, 10, np.nan, np.nan, np.nan, np.nan, 20, np.nan],
              index=pd.date_range("2026-03-01", periods=8))
print(x.interpolate(method="time", limit=2, limit_area="inside").tolist())`,
      options: [
        'nan, 10, 12, 14, nan, nan, 20, nan',
        'nan, 10, 12, 14, 16, 18, 20, 20',
        'nan, 10, 12, 14, 16, 18, 20, nan',
        '10, 10, 12, 14, nan, nan, 20, 20'],
      answer: 0,
      explain: String.raw`The leading NaN has no recorded value before it, so <code>inside</code> leaves it. The gap between 10 and 20 is four days long and <code>limit=2</code> fills only its first two days (12 and 14) on the straight line to 20 (2 per day). The trailing NaN is outside. Without the limit and area you would get the second option.`,
      keepOrder: true },

    { id: 'lab2-q28', section: 's3', type: 'order', difficulty: 2,
      q: String.raw`Order the steps of judging a fill with hidden values.`,
      items: [String.raw`Keep only rides whose fare is known`, String.raw`Hide the fares of some of them (identifier divisible by 5)`, String.raw`Fill the hidden fares back in with each method`, String.raw`Compute the mean absolute error against the true fares`, String.raw`Look at filled against true to see where each fill fails`],
      explain: String.raw`You can only score a fill where the truth is known, so first restrict to known fares, then hide, fill, measure, and finally plot.` },

    { id: 'lab2-q29', section: 's3', type: 'open', difficulty: 3,
      q: String.raw`The iterative fill has the lowest error overall (77 den) but errs by roughly 390 to 490 denars on three short standstill rides. Explain what that tells you about reading a mean absolute error.`,
      model: String.raw`The mean absolute error is an average and can hide a systematic failure in a group of rides. The scatter of filled against true shows that the linear model learned "long duration means high fare", mostly from the intercity rides, so it overestimates short rides stuck in traffic (627 to 728 denars against a true 240): a taxi stuck in a jam charges mostly by distance. So a fill should be judged both by the average error and by a plot that shows where it fails.` },

    { id: 'lab2-q30', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`Why must <code>pd.to_datetime</code> be applied to <code>ride_date</code> before comparing it with <code>"2026-08-01"</code>?`,
      options: [
        String.raw`A string comparison works only while every date has the same text format; a real date does not depend on it`,
        String.raw`Strings cannot be compared with <code>&gt;=</code> in pandas`,
        String.raw`<code>to_datetime</code> fills the missing dates`,
        String.raw`Otherwise the test rides would contain the rides of August 2025`],
      answer: 0,
      explain: String.raw`ISO text such as 2026-08-01 happens to sort correctly, but only if all rows use that format; parsing makes the comparison independent of the text.` },

    /* ---------- s4: Task 3 ---------- */
    { id: 'lab2-q31', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`How many training rides does the IQR rule (1.5 IQR beyond the quartiles) flag as unusual distances? (Training quartiles 3.8 and 6.375 km, upper fence 10.24 km.)`,
      answer: 14, tol: 0, unit: 'rides',
      explain: String.raw`Everything above 10.24 km: the 10 intercity rides and the 4 city rides of 420 to 500 km.` },

    { id: 'lab2-q32', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`How many training rides does the three-standard-deviation rule flag? (Mean 14.7 km, SD 56 km.)`,
      answer: 4, tol: 0, unit: 'rides',
      explain: String.raw`The fence is \( 14.7 + 3 \cdot 56 \approx 183 \) km, so only the four rides of 420 to 500 km exceed it. The intercity rides (up to 170 km) pass.` },

    { id: 'lab2-q33', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`Why does the z-score rule flag far fewer distances than the IQR rule here?`,
      options: [
        String.raw`The few extreme values inflate the mean and the SD that the rule uses, so the fence moves out and hides them and their neighbours (masking)`,
        String.raw`The z-score rule is always the stricter rule`,
        String.raw`The IQR rule uses the test rides as well`,
        String.raw`The distances are normally distributed, which suits the IQR rule better`],
      answer: 0,
      explain: String.raw`Masking: quartiles hardly move with extreme values, mean and SD do. The z-score rule is not "always stricter"; on other data it flags more. The distances are strongly skewed, not normal.` },

    { id: 'lab2-q34', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`What does this cell print?`,
      code: String.raw`v = pd.Series([1, 2, 3, 4, 100])
q1, q3 = v.quantile([0.25, 0.75])
print(v[v > q3 + 1.5 * (q3 - q1)].tolist(), (np.abs(v - v.mean()) / v.std(ddof=0) > 3).sum())`,
      options: ['[100] 0', '[100] 1', '[] 0', '[4, 100] 1'],
      answer: 0,
      explain: String.raw`\( Q_1 = 2 \), \( Q_3 = 4 \), fence \( 4 + 1.5 \cdot 2 = 7 \), so 100 is flagged. But the mean is 22 and the SD 39, so 100 has \( z = 2.0 \) and the z-score rule flags nothing: the outlier masks itself.` },

    { id: 'lab2-q35', section: 's4', type: 'tf', difficulty: 1,
      q: String.raw`A value flagged by the IQR rule is an error and should be deleted.`,
      answer: false,
      explain: String.raw`A flag says only "unusual". The 10 intercity rides are flagged and genuine. Whether a value is wrong is decided by checking it against other columns of the same ride.` },

    { id: 'lab2-q36', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`A city ride is recorded as 460 km in 15 minutes with a fare of 260 denars. City rides pay about 54 den per km. What is the most likely conclusion?`,
      options: [
        String.raw`An error: the speed would be about 1 840 km/h and the fare matches about 5 km; set the distance to missing and refill it`,
        String.raw`Genuine: long rides exist, so keep it unchanged`,
        String.raw`Genuine: the fare is low because of a discount`,
        String.raw`An error in the fare: set the fare to missing instead`],
      answer: 0,
      explain: String.raw`Two other columns (duration and fare) contradict the distance and agree with each other (5 km at a normal speed). So the distance is the wrong value, probably a dropped decimal point (4.6 km as 460).` },

    { id: 'lab2-q37', section: 's4', type: 'fill', difficulty: 2,
      q: String.raw`Complete the fixed rule that marks the impossible city distances (it learns nothing from the data, so it can run on <code>X</code>, <code>X_train</code> and <code>X_test</code>).`,
      code: String.raw`CITY_LIMIT_KM = ____

def mark_distance_errors(frame):
    error = (frame["ride_type"] == "city") & (frame["distance_km"] > CITY_LIMIT_KM)
    return frame.assign(distance_km=frame["distance_km"].mask(error))`,
      answers: ['50'],
      explain: String.raw`50 km: the longest genuine city ride is 9.5 km and the shortest intercity ride 43.2 km, so any value above 50 for a city ride is an error. The check is a domain rule, not a statistic learned from the rides.` },

    { id: 'lab2-q38', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`Among the 280 training city rides with a known distance, how many are flagged by <em>both</em> Isolation Forest and Local Outlier Factor (<code>contamination=0.02</code>, seed 2026, 20 neighbours)?`,
      answer: 4, tol: 0, unit: 'rides',
      explain: String.raw`Each detector flags 6 rides (2% of 280 is 5.6), and 4 of them coincide: 84063, 84095, 84150, 84185, short rides of 2.6 to 2.9 km that took 30 to 34 minutes.` },

    { id: 'lab2-q39', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`What should be done with the four rides flagged by both detectors?`,
      options: [
        String.raw`Keep them: all four were driven in standstill traffic and their fares match, so they are genuine rides stuck in a jam`,
        String.raw`Delete them: two detectors agreeing proves that they are errors`,
        String.raw`Cap their duration at the 99th percentile`,
        String.raw`Set their distance to missing and refill it`],
      answer: 0,
      explain: String.raw`A detector measures "different from the rest", not "wrong". Nothing in the other columns contradicts these rides, and they are what a lower rating may come from; deleting them would teach the model that jams do not exist.` },

    { id: 'lab2-q40', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`Why are both columns standardized before Isolation Forest and LOF look at the pair distance and duration?`,
      options: [
        String.raw`Both detectors work with distances between rides, and minutes (up to 34) would otherwise outweigh kilometres`,
        String.raw`Standardizing removes the outliers`,
        String.raw`The detectors cannot read columns with decimals`,
        String.raw`It is needed to set <code>contamination</code>`],
      answer: 0,
      explain: String.raw`Without a common scale the column with the larger numbers dominates the distances. Standardizing does not remove anything and has nothing to do with <code>contamination</code>.` },

    { id: 'lab2-q41', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`What is the 99th percentile of <code>wait_min</code> among the training rides (two decimals)?`,
      code: String.raw`wait_low, wait_high = X_train["wait_min"].quantile([0.01, 0.99])`,
      answer: 13.24, tol: 0.01, unit: 'min',
      explain: String.raw`The bounds are 2.0 and 13.24 minutes. No training ride waited longer than 15 minutes.` },

    { id: 'lab2-q42', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`How many test rides have a waiting time beyond the training bounds 2.0 and 13.24 minutes?`,
      answer: 6, tol: 0, unit: 'rides',
      explain: String.raw`Six test rides, all above the upper bound, with waits of 24 to 32 minutes; none is below 2.` },

    { id: 'lab2-q43', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`The lab decides not to cap the waiting time. Which reason is the strongest?`,
      options: [
        String.raw`The long waits (24 to 32 min) are realistic and come with lower ratings (3.7 against 4.6), so capping would erase the signal the model needs`,
        String.raw`Capping is never allowed on test rides`,
        String.raw`Percentiles cannot be computed for a discrete column`,
        String.raw`Capping would make the mean smaller than the median`],
      answer: 0,
      explain: String.raw`Capping suits a value believed wrong or one that would overpower a fit. Here the long wait is plausibly the <em>reason</em> for the low rating. (Percentiles of a count are fine, and the bounds are applied to test rides as a rule learned from training; the point is whether to apply them at all.)` },

    { id: 'lab2-q44', section: 's4', type: 'open', difficulty: 3,
      q: String.raw`Describe how you decide whether the 14 distances flagged by the IQR rule are errors or genuine values, and what you do in each case.`,
      model: String.raw`A flag only says "unusual", so I check each value against other columns of the same ride. For the 10 intercity rides the speed is a steady 58 to 61 km/h and the fares grow with distance, so every column agrees: genuine, kept unchanged (<code>ride_type</code> already says that they are long). For the 4 city rides of 420 to 500 km the duration of 12 to 15 minutes implies about 2 000 km/h and the fares of 220 to 270 denars imply 4 to 5 km: errors. Their true value cannot be proven, so the distance is set to missing and the iterative fill restores it. The repair is a fixed rule (a city ride above 50 km), applied to X, X_train and X_test.` },

    /* ---------- s5: Task 4 ---------- */
    { id: 'lab2-q45', section: 's5', type: 'mc', difficulty: 3,
      q: String.raw`What does this cell print?`,
      code: String.raw`enc = OrdinalEncoder()          # no categories given
print(enc.fit_transform(pd.DataFrame({"t": ["light", "heavy", "standstill", "moderate"]})).ravel().tolist())`,
      options: ['[1.0, 0.0, 3.0, 2.0]', '[0.0, 2.0, 3.0, 1.0]', '[0.0, 1.0, 2.0, 3.0]', '[3.0, 2.0, 1.0, 0.0]'],
      answer: 0,
      explain: String.raw`Without <code>categories=</code> the levels are sorted alphabetically: heavy 0, light 1, moderate 2, standstill 3. So light is 1, heavy 0, standstill 3, moderate 2. The order must be given: <code>categories=[["light", "moderate", "heavy", "standstill"]]</code>.` },

    { id: 'lab2-q46', section: 's5', type: 'num', difficulty: 2,
      q: String.raw`The labels without an order are <code>ride_type</code> (2 levels), <code>booking_channel</code> (3), <code>payment</code> (3) and <code>vehicle</code> (3). With <code>OneHotEncoder(drop="if_binary")</code>, how many columns do they become?`,
      answer: 10, tol: 0, unit: 'columns',
      explain: String.raw`\( 1 + 3 + 3 + 3 = 10 \). The two-level <code>ride_type</code> keeps a single column; the pickup area is not part of this count (it becomes one frequency column).` },

    { id: 'lab2-q47', section: 's5', type: 'num', difficulty: 2,
      q: String.raw`What is the share of Aerodrom among the 294 training rides (four decimals)? It is the second most common area.`,
      answer: 0.1293, tol: 0.0005,
      explain: String.raw`\( 38 / 294 = 0.1293 \). The frequency encoder replaces every Aerodrom ride with this share.` },

    { id: 'lab2-q48', section: 's5', type: 'mc', difficulty: 2,
      q: String.raw`Why does <code>PowerTransformer(method="box-cox").fit(X_train[["tip"]])</code> raise an error?`,
      options: [
        String.raw`Box-Cox needs strictly positive data and 62 training rides tipped 0`,
        String.raw`The tip is not skewed, so there is nothing to transform`,
        String.raw`Box-Cox only works on integer columns`,
        String.raw`The tip has missing values`],
      answer: 0,
      explain: String.raw`Box-Cox is defined for positive values only. Yeo-Johnson extends the same family to zero and negative values, so the tip uses it. The tip is skewed (1.17) and has no gaps.` },

    { id: 'lab2-q49', section: 's5', type: 'fill', difficulty: 2,
      q: String.raw`Complete the transformer for the tip, which has many zeros.`,
      code: String.raw`PowerTransformer(method="____").fit(X_train[["tip"]])`,
      answers: ['yeo-johnson', 'yeo_johnson', 'yeojohnson'],
      explain: String.raw`<code>"yeo-johnson"</code> accepts zeros (it is the default of <code>PowerTransformer</code>). It finds \( \lambda = 0.42 \) and cuts the skew from 1.17 to \( -0.22 \).` },

    { id: 'lab2-q50', section: 's5', type: 'mc', difficulty: 2,
      q: String.raw`Box-Cox finds \( \lambda = 0.005 \) for <code>driver_trips</code>. What transform is that practically?`,
      options: [
        String.raw`The logarithm (\( \lambda = 0 \)); the skew falls from 1.71 to 0.00`,
        String.raw`No transform (\( \lambda = 1 \))`,
        String.raw`The square root (\( \lambda = 0.5 \))`,
        String.raw`The square (\( \lambda = 2 \))`],
      answer: 0,
      explain: String.raw`In the Box-Cox family \( \lambda = 0 \) is defined as \( \ln x \), and 0.005 is practically 0. \( \lambda = 1 \) leaves the data unchanged, 0.5 is a square root.` },

    { id: 'lab2-q51', section: 's5', type: 'match', difficulty: 2,
      q: String.raw`Match each column to the scale the lab gives it.`,
      pairs: [[String.raw`<code>distance_km</code>, <code>duration_min</code>, <code>fare</code>`, 'RobustScaler'], [String.raw`<code>driver_trips</code> (positive, long tail)`, 'Box-Cox, then standardized'], [String.raw`<code>tip</code> (62 zeros, long tail)`, 'Yeo-Johnson, then standardized'], [String.raw`<code>traffic</code> codes 0 to 3`, 'MinMaxScaler']],
      explain: String.raw`Robust scaling for the columns whose skew is two populations; power transforms for genuine right tails (Yeo-Johnson where zeros occur); min-max for bounded ordinal codes.` },

    { id: 'lab2-q52', section: 's5', type: 'mc', difficulty: 3,
      q: String.raw`The skew of <code>fare</code> is 5.4 over all training rides but 0.66 among the city rides. Why not apply a power transform?`,
      options: [
        String.raw`The skew comes from two populations (city and intercity) and a power transform would squeeze intercity rides toward city rides and bend the fare-distance line; a <code>RobustScaler</code> keeps them apart`,
        String.raw`A power transform cannot be applied to a column with gaps`,
        String.raw`The fare is a label, not a number`,
        String.raw`A skew above 5 means the column is already normal`],
      answer: 0,
      explain: String.raw`The "tail" is a second group, which <code>ride_type</code> already identifies. A <code>RobustScaler</code> centres on the median and divides by the IQR of the (mostly city) rides, so intercity rides simply remain large.` },

    { id: 'lab2-q53', section: 's5', type: 'mc', difficulty: 3,
      q: String.raw`What does this cell print?`,
      code: String.raw`oh = OneHotEncoder(drop="if_binary", handle_unknown="ignore", sparse_output=False)
oh.fit(pd.DataFrame({"c": ["a", "b", "a"]}))
print(oh.transform(pd.DataFrame({"c": ["a", "b", "z"]})).ravel().tolist())`,
      options: ['[0.0, 1.0, 0.0]', '[0.0, 1.0, 1.0]', 'a ValueError about the unknown category z', '[1.0, 0.0, 0.0]'],
      answer: 0,
      explain: String.raw`With <code>drop="if_binary"</code> the single column is "c_b": a is 0, b is 1. The unseen z is ignored, i.e. encoded as all zeros, which here is the same as a. Without <code>handle_unknown="ignore"</code> it would raise an error.` },

    { id: 'lab2-q54', section: 's5', type: 'tf', difficulty: 2,
      q: String.raw`Sopište and Studeničani occur only among the test rides. The frequency encoder fitted on the training rides gives them the share 0.`,
      answer: true,
      explain: String.raw`<code>map(share)</code> returns <code>NaN</code> for an area absent from <code>fit</code> and <code>fillna(0)</code> turns it into 0: "as far as the training rides know, nobody is picked up there".` },

    /* ---------- s6: Task 5 ---------- */
    { id: 'lab2-q55', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`Which line leaks information from the test rides?`,
      code: String.raw`X_train, X_test = X[~is_test], X[is_test]           # line 1
median = X_train["wait_min"].median()                # line 2
cap = X["wait_min"].quantile(0.99)                   # line 3
X_test = X_test.fillna({"wait_min": median})         # line 4`,
      options: [String.raw`The line that computes <code>cap</code> from <code>X</code>`, String.raw`The line that computes <code>median</code> from <code>X_train</code>`, String.raw`The line that splits the table`, String.raw`The line that fills <code>X_test</code> with the training median`],
      answer: 0,
      explain: String.raw`<code>X</code> contains the test rides, so the 99th percentile already includes the values it will judge (13 minutes from the training rides against 25 minutes from all rides). Learning from <code>X_train</code> and applying to <code>X_test</code> (lines 2 and 4) is the correct pattern.` },

    { id: 'lab2-q56', section: 's6', type: 'num', difficulty: 1,
      q: String.raw`How many columns has the prepared training table (3 meter columns, the fare flag, 4 further numeric columns, the traffic code, 10 one-hot columns, the area share)?`,
      answer: 20, tol: 0, unit: 'columns',
      explain: String.raw`\( 3 + 1 + 4 + 1 + 10 + 1 = 20 \). The test table has the same 20 columns; they have 294 and 98 rows.` },

    { id: 'lab2-q57', section: 's6', type: 'fill', difficulty: 1,
      q: String.raw`Complete the application of the fitted preparation to the test rides.`,
      code: String.raw`prepared_train = preparation.fit_transform(X_train)
prepared_test = preparation.____(X_test)`,
      answers: ['transform'],
      explain: String.raw`<code>fit_transform</code> learns and applies on the training rides; the test rides only get <code>transform</code>, so nothing is learned from them.` },

    { id: 'lab2-q58', section: 's6', type: 'num', difficulty: 3,
      q: String.raw`The known test waits are standardized with the mean and SD of the training rides: their SD is 2.52. With the mean and SD of <em>all</em> rides it is smaller. What is the spread then (two decimals)? (Training SD 2.47 and all-rides SD 3.79, test SD about 6.2.)`,
      answer: 1.64, tol: 0.03,
      explain: String.raw`Standardized waits have the spread (SD of the test waits) / (SD used). With the training SD: \( 6.2/2.47 \approx 2.52 \); with the all-rides SD that the long test waits inflated: \( 6.2/3.79 \approx 1.64 \). The leak makes the test rides look more ordinary.` },

    { id: 'lab2-q59', section: 's6', type: 'num', difficulty: 3,
      q: String.raw`How many known test waits lie beyond the 99th percentile of the waiting time of <em>all</em> rides (25.35 min)? With the training 99th percentile (13.24 min) it is 6.`,
      answer: 4, tol: 0, unit: 'rides',
      explain: String.raw`The six waits are 24, 25, 26, 30, 30, 32 minutes; only 26, 30, 30 and 32 exceed 25.35. The leak moved the percentile from 13 to 25 minutes and hid two of the six.` },

    { id: 'lab2-q60', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`A preparation fitted on all rides is applied to the test rides from Sopište. Compared with the preparation fitted on the training rides, what changes?`,
      options: [
        String.raw`The area gets a share of 0.0051 (2 of 392 rides) instead of 0, so the test rides look less new than they are`,
        String.raw`The area gets a larger share than any training area`,
        String.raw`The area is dropped from the prepared table`,
        String.raw`Nothing changes, because the area is not used by the model`],
      answer: 0,
      explain: String.raw`The leaky encoder has already counted the 2 test rides of each new area (and every other share changes slightly, because the denominator grows from 294 to 392). The honest encoder gives 0, which is scaled to \( -1.83 \) against \( -1.59 \).` },

    { id: 'lab2-q61', section: 's6', type: 'multi', difficulty: 2,
      q: String.raw`Which of these is a leak of the test rides into the preparation?`,
      options: [
        String.raw`Computing the median of <code>wait_min</code> on all rides before the split`,
        String.raw`Fitting <code>PowerTransformer</code> on <code>X</code> instead of <code>X_train</code>`,
        String.raw`Calling <code>preparation.transform(X_test)</code> after fitting on <code>X_train</code>`,
        String.raw`Fitting the <code>OneHotEncoder</code> on the test rides to get their categories`],
      answer: [0, 1, 3],
      explain: String.raw`Anything that learns a number, a category list or a model from rows that include test rides leaks. Applying a fitted preparation (<code>transform</code>) to the test rides is the intended use.` },

    { id: 'lab2-q62', section: 's6', type: 'tf', difficulty: 2,
      q: String.raw`Leakage needs the target: the preparation leaks only if it was fitted with the ratings of the test rides.`,
      answer: false,
      explain: String.raw`No rating was used in 5.2 and the test features alone already leak: their values enter the mean, SD, shares and percentiles that the preparation learns. Fitting on features of rides you will be tested on is enough.` },

    { id: 'lab2-q63', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`Why is the distance check (<code>mark_distance_errors</code>) the first step of the pipeline?`,
      options: [
        String.raw`The impossible distances must be missing before the iterative fill learns the fare-distance relationship, or they distort it (141 instead of about 217 den)`,
        String.raw`<code>ColumnTransformer</code> cannot be the first step`,
        String.raw`The check learns the median distance, which the later steps need`,
        String.raw`It removes the test rides with errors`],
      answer: 0,
      explain: String.raw`The four rides of 420 to 500 km teach the regression that distance hardly matters, so a 3.8 km ride got 141 denars in 2.2. With the check first, the same ride gets 217. The check is a fixed rule that learns nothing, and no test ride has an error.` },

    { id: 'lab2-q64', section: 's6', type: 'open', difficulty: 3,
      q: String.raw`Explain, using the waiting time, what goes wrong when the preparation is fitted on all rides, and why this matters for the evaluation.`,
      model: String.raw`The six long test waits (24 to 32 min) become part of the data from which the mean, SD and 99th percentile are learned. They stretch the SD from 2.47 to 3.79 and the 99th percentile from 13 to 25 minutes, so standardized test waits spread only 1.64 instead of 2.52 units, the largest wait shrinks from 10.8 to 6.9 SD, and only 4 instead of 6 test rides count as beyond the percentile. The test rides look more ordinary than they are, so an evaluation on them would be too optimistic, and the real warning (waits in autumn 2026 longer than anything in the training data) would be partly hidden. Fitted on the training rides only, the preparation shows the test rides as new rides would arrive.` },

    { id: 'lab2-q65', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`In the decision table, which entry for <code>wait_min</code> is complete?`,
      options: [
        String.raw`Median fill 5 min, no indicator: no pattern after the Bonferroni correction and the column is right-skewed`,
        String.raw`Median fill, because medians are robust`,
        String.raw`Filled, as in the lecture`,
        String.raw`Median fill 5 min`],
      answer: 0,
      explain: String.raw`A decision names the treatment <em>and</em> the reason from the data (the evidence of 1.2). A general remark or only the number is half an answer.` },

    /* ---------- s7: patterns ---------- */
    { id: 'lab2-q66', section: 's7', type: 'match', difficulty: 2,
      q: String.raw`Match each situation to the treatment the lab uses.`,
      pairs: [[String.raw`MCAR gaps in a right-skewed number`, 'Median fill'], [String.raw`Value does not exist (surcharge of an electric car)`, 'Constant 0'], [String.raw`MAR gaps in a number that other columns predict`, 'IterativeImputer or KNNImputer'], [String.raw`Missing days in a daily series`, 'asfreq then interpolate with a limit'], [String.raw`Rows without the response`, 'Drop the rows']],
      explain: String.raw`Treatment follows mechanism: a typical value for MCAR, a constant where the value does not apply, a model where other columns explain the gap, a limited interpolation in time, and no invention at all for the target.` },

    { id: 'lab2-q67', section: 's7', type: 'order', difficulty: 2,
      q: String.raw`Order the workflow of the lab.`,
      items: [String.raw`Read with the right marker and count the gaps`, String.raw`Explain each gap (MAR, does not exist, MCAR)`, String.raw`Drop the rides without a rating`, String.raw`Split the rides by date`, String.raw`Judge unusual values with other columns`, String.raw`Fit fills, encoders and scalers on the training rides in one pipeline`, String.raw`Record every decision with its reason`],
      explain: String.raw`Mechanism before treatment; the split before anything is learned; errors repaired before a fill learns from them; a decision table at the end.` },

    { id: 'lab2-q68', section: 's7', type: 'multi', difficulty: 2,
      q: String.raw`Which statements about the lab are true?`,
      options: [
        String.raw`Rides without a rating are dropped, feature gaps are filled`,
        String.raw`The 10 intercity rides above the IQR fence are kept because their speed and fare confirm the distance`,
        String.raw`The tip gets Box-Cox because it is right-skewed`,
        String.raw`A fuel-surcharge indicator is added because the gaps carry information`],
      answer: [0, 1],
      explain: String.raw`The tip has 62 zeros, so it gets Yeo-Johnson; the surcharge indicator would repeat <code>vehicle_electric</code>.` },

    { id: 'lab2-q69', section: 's7', type: 'open', difficulty: 3,
      q: String.raw`A colleague says: "Outliers are bad, so remove everything the IQR rule flags, then scale everything with StandardScaler fitted on all rides, it is only scaling." Give two corrections, using this lab.`,
      model: String.raw`First, a flag only says "unusual": of the 14 flagged distances, 10 are genuine intercity rides (steady 58 to 61 km/h, fare grows with distance) and only the 4 city rides of 420 to 500 km are errors; deleting all 14 would remove every long ride from the training data, and even the errors are better repaired (set missing, refilled). Second, scaling learns numbers (mean, SD), and fitted on all rides these include the test rides: the six long test waits stretch the SD from 2.47 to 3.79 and make the test rides look more ordinary. Every scaler is fitted on the training rides inside a pipeline and only applied to the test rides. (Also, a StandardScaler is the wrong tool for skewed columns: power transforms and robust scaling suit them.)` }
  ],

  flashcards: [
    { section: 's1', front: String.raw`Why is the lab's marker <code>n.a.</code> dangerous without <code>na_values</code>?`, back: String.raw`Numeric columns that contain it are read as text, <code>isna()</code> finds nothing, and in <code>payment</code> it looks like a fourth category.` },
    { section: 's1', front: String.raw`Which column is the response in the taxi lab?`, back: String.raw`<code>rating</code>. It is predicted by a later model, so its gaps are never filled.` },
    { section: 's2', front: String.raw`How do you find the marker for missing values?`, back: String.raw`Read as text (<code>dtype=str, keep_default_na=False</code>), try <code>pd.to_numeric(errors="coerce")</code> on the numeric columns, and list what does not parse; also check the label columns.` },
    { section: 's2', front: String.raw`How do you test whether gaps depend on another column?`, back: String.raw`Categorical: chi-squared on <code>pd.crosstab(other, is_missing)</code>. Numeric: Mann-Whitney between rides with and without the gap. Correct for the number of tests (Bonferroni, \(0.05/12\)).` },
    { section: 's2', front: String.raw`Fare gaps: mechanism?`, back: String.raw`MAR on <code>booking_channel</code>: 37% of street hails lack a fare against 2% of app and phone rides (p &lt; 0.0001).` },
    { section: 's2', front: String.raw`Fuel-surcharge gaps: mechanism and fill?`, back: String.raw`The value does not exist: all 51 electric cars, no other vehicle. Fill with the constant 0.` },
    { section: 's2', front: String.raw`What can the dependence tests not show?`, back: String.raw`MNAR. A gap that depends on the missing value itself leaves no trace in observed columns; it can only be argued from what the data mean.` },
    { section: 's2', front: String.raw`Cost of <code>df.dropna()</code> on the taxi rides`, back: String.raw`250 of 400 rides remain (62.5%) and street hails fall from 42.5% to 32.8%, because the gaps depend on the channel.` },
    { section: 's2', front: String.raw`Rule for gaps in the target and in features`, back: String.raw`Drop rows whose target is missing (8 unrated rides); fill gaps in features.` },
    { section: 's3', front: String.raw`Why a split by time?`, back: String.raw`The model predicts future rides, so the test rides are the latest ones (from 1 August 2026): 294 training, 98 test rides.` },
    { section: 's3', front: String.raw`Single-value fills of 2.2`, back: String.raw`<code>payment</code>: most frequent (cash); <code>wait_min</code>: median (5.0); <code>fuel_surcharge</code>: constant 0. Fare: <code>IterativeImputer</code> plus <code>fare_missing</code> flag.` },
    { section: 's3', front: String.raw`When does a missing-indicator column help?`, back: String.raw`When the absence carries information that no other column holds (fare). Not when another column repeats it (<code>vehicle_electric</code> for the surcharge) or when the gap is MCAR.` },
    { section: 's3', front: String.raw`How do you score a fill?`, back: String.raw`Hide values you know, fill them back, compute the mean absolute error, and plot filled against true. Fare: median 228, 5-NN 111, iterative 77 denars.` },
    { section: 's3', front: String.raw`Why standardize before <code>KNNImputer</code>?`, back: String.raw`Neighbours are found by distance; unscaled <code>driver_trips</code> in the thousands would decide who is near. Use <code>inverse_transform</code> to return to original units.` },
    { section: 's3', front: String.raw`Filling gaps in a daily series`, back: String.raw`<code>asfreq("D")</code> makes missing days visible, then <code>interpolate(method="time", limit=3, limit_area="inside")</code>. 29 days missing, 11 remain (the 14-day gap).` },
    { section: 's4', front: String.raw`IQR rule against z-score rule`, back: String.raw`IQR: beyond \(Q_1-1.5\,IQR\), \(Q_3+1.5\,IQR\) (14 rides). z-score: \(|z|>3\) (4 rides). Extreme values inflate mean and SD and mask themselves.` },
    { section: 's4', front: String.raw`Error or genuine?`, back: String.raw`Check other columns of the same ride (speed, fare-implied distance). Error: repair by a fixed rule. Genuine: keep.` },
    { section: 's4', front: String.raw`What do Isolation Forest and LOF detect?`, back: String.raw`Unusual combinations. Forest: few random splits isolate the point. LOF: its neighbourhood is sparser than its neighbours'. Standardize first; <code>contamination</code> forces a share to be flagged.` },
    { section: 's4', front: String.raw`Why was the waiting time not capped?`, back: String.raw`The 6 test waits of 24 to 32 min beyond the training bounds (2 and 13.24) are realistic and come with lower ratings (3.7 against 4.6); capping would erase the signal.` },
    { section: 's5', front: String.raw`Encoding by kind of label`, back: String.raw`Ordered: <code>OrdinalEncoder(categories=[order])</code>. Few unordered levels: one-hot (<code>drop="if_binary"</code>, <code>handle_unknown="ignore"</code>). Many rare levels: frequency encoding.` },
    { section: 's5', front: String.raw`Box-Cox or Yeo-Johnson?`, back: String.raw`Box-Cox needs strictly positive data (driver trips, \(\lambda=0.005\), about log). Yeo-Johnson accepts zeros (tip, 62 zeros, \(\lambda=0.42\)).` },
    { section: 's5', front: String.raw`Why <code>RobustScaler</code> for distance, duration and fare?`, back: String.raw`Their skew of 5 to 6 is two populations (city and intercity); a power transform would squeeze intercity rides. Median and IQR of city rides set the scale.` },
    { section: 's6', front: String.raw`What does the fit/transform contract say?`, back: String.raw`<code>fit</code> learns from the training rides, <code>transform</code> only applies. The test rides never get <code>fit</code>.` },
    { section: 's6', front: String.raw`Effect of fitting on all rides (waiting time)`, back: String.raw`SD 2.47 becomes 3.79, 99th percentile 13 becomes 25 min, spread of test waits 2.52 becomes 1.64, rides beyond the percentile 6 becomes 4: test rides look more ordinary.` }
  ],

  glossary: [
    { term: 'Disguised missing value', section: 's2', def: String.raw`A gap written as ordinary text such as <code>n.a.</code>; read it with <code>na_values</code>.` },
    { term: 'MCAR', section: 's2', def: String.raw`Missing completely at random: the gaps depend on nothing.` },
    { term: 'MAR', section: 's2', def: String.raw`Missing at random: the chance of a gap depends on an observed column (fare on channel).` },
    { term: 'MNAR', section: 's2', def: String.raw`Missing not at random: the gap depends on the missing value itself; not detectable from observed columns.` },
    { term: 'Structural missingness', section: 's2', def: String.raw`The value does not exist (fuel surcharge of an electric car); fill with a constant.` },
    { term: 'Listwise deletion', section: 's2', def: String.raw`Dropping every row with any gap (<code>dropna()</code>); can shift the mix of the data.` },
    { term: 'Bonferroni correction', section: 's2', def: String.raw`Divide the significance level by the number of tests (here \(0.05/12\)).` },
    { term: 'Imputation', section: 's3', def: String.raw`Filling a gap with a value (single value, neighbours, or model).` },
    { term: 'MissingIndicator', section: 's3', def: String.raw`A 0/1 column recording which values were missing.` },
    { term: 'IterativeImputer', section: 's3', def: String.raw`Predicts each column with gaps from the others by regression, in rounds.` },
    { term: 'KNNImputer', section: 's3', def: String.raw`Fills a gap with the mean of the k most similar rows; needs standardized columns.` },
    { term: 'Mean absolute error', section: 's3', def: String.raw`\( \frac{1}{n}\sum |\hat{y}_i - y_i| \): the average distance of a fill from the truth.` },
    { term: 'Masking', section: 's4', def: String.raw`Extreme values inflate the mean and SD and thereby hide themselves from the z-score rule.` },
    { term: 'Isolation Forest', section: 's4', def: String.raw`Detector: unusual points are isolated by few random splits.` },
    { term: 'Local Outlier Factor', section: 's4', def: String.raw`Detector: compares the density around a point with that around its neighbours.` },
    { term: 'Capping (winsorizing)', section: 's4', def: String.raw`Replacing values beyond a bound with the bound.` },
    { term: 'Frequency encoding', section: 's5', def: String.raw`Replacing a category by its share of the training rows; 0 for unseen categories.` },
    { term: 'One-hot encoding', section: 's5', def: String.raw`One 0/1 column per category (<code>drop="if_binary"</code> keeps one for two categories).` },
    { term: 'Power transform', section: 's5', def: String.raw`Box-Cox (positive data) or Yeo-Johnson (also zeros) with a fitted \(\lambda\) to reduce skew.` },
    { term: 'RobustScaler', section: 's5', def: String.raw`Centres on the median and divides by the IQR.` },
    { term: 'Data leakage', section: 's6', def: String.raw`Test rides influencing what the preparation learns; makes evaluation optimistic.` },
    { term: 'ColumnTransformer', section: 's6', def: String.raw`Sends each group of columns through its own steps; part of the single preparation.` }
  ],

  cheats: [
    { title: 'Mechanism to treatment', html: String.raw`<table class="tbl compact"><thead><tr><th>Pattern</th><th>Treatment</th></tr></thead><tbody>
<tr><td>MCAR label / skewed number</td><td>most frequent / median</td></tr>
<tr><td>value does not exist</td><td>constant 0</td></tr>
<tr><td>MAR, related columns</td><td>Iterative or KNN, plus indicator if informative</td></tr>
<tr><td>target missing</td><td>drop rows</td></tr></tbody></table>` },
    { title: 'Gap tests', html: String.raw`<pre class="code"><code>stats.chi2_contingency(pd.crosstab(other, gap))[1]
stats.mannwhitneyu(other[gap], other[~gap]).pvalue
# threshold 0.05 / 12</code></pre>` },
    { title: 'Judging a fill', html: String.raw`<ul><li>Hide known values, fill, mean absolute error.</li><li>Fare: median 228, 5-NN 111, iterative 77 den.</li><li>Look at filled against true.</li></ul>` },
    { title: 'Time gaps', html: String.raw`<pre class="code"><code>s = df.set_index("date")["rides"].asfreq("D")
s.interpolate(method="time", limit=3, limit_area="inside")</code></pre>` },
    { title: 'Outliers', html: String.raw`<ul><li>IQR fence \(Q\pm1.5\,IQR\); z-score \(|z|>3\) (masking).</li><li>Decide with other columns: speed, fare-implied distance.</li><li>Error: fixed rule, set missing and refill. Genuine: keep.</li></ul>` },
    { title: 'Encoders and scalers', html: String.raw`<table class="tbl compact"><tbody>
<tr><td>ordered label</td><td>OrdinalEncoder(categories=...)</td></tr>
<tr><td>unordered</td><td>OneHotEncoder(drop="if_binary", handle_unknown="ignore")</td></tr>
<tr><td>many levels</td><td>frequency encoding</td></tr>
<tr><td>two populations</td><td>RobustScaler</td></tr>
<tr><td>right tail</td><td>Box-Cox (positive) / Yeo-Johnson</td></tr></tbody></table>` },
    { title: 'Leakage checklist', html: String.raw`<ul><li>Split first; fit only on <code>X_train</code>.</li><li><code>fit_transform</code> train, <code>transform</code> test.</li><li>Fitted on all: wait SD 2.47 to 3.79, p99 13 to 25 min, test beyond p99 6 to 4.</li></ul>` }
  ]
};
