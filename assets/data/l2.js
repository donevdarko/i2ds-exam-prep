/* Lecture 2: Acquiring, storing and preparing data. */
window.VNP_DATA = window.VNP_DATA || {};
window.VNP_DATA.l2 = {
  sections: [
    { id: 's1', title: 'Data, sources and open data' },
    { id: 's2', title: 'Data types, measurement and quality' },
    { id: 's3', title: 'Storage formats' },
    { id: 's4', title: 'Working with tables in pandas' },
    { id: 's5', title: 'Data preparation and cleaning' },
    { id: 's6', title: 'Encoding, scaling and the law' },
    { id: 's7', title: 'Summary and exam checklist' }
  ],

  questions: [
    /* ---------------- s1 ---------------- */
    { id: 'l2-q01', section: 's1', type: 'mc', difficulty: 1,
      q: String.raw`Which of these is <strong>not</strong> one of the five Vs of large-scale data?`,
      options: [String.raw`Veracity`, String.raw`Velocity`, String.raw`Validity`, String.raw`Variety`],
      answer: 2,
      explain: String.raw`The five Vs are Volume, Variety, Velocity, Veracity and Value. <em>Validity</em> is a data-quality dimension, not a V.` },

    { id: 'l2-q02', section: 's1', type: 'match', difficulty: 1,
      q: String.raw`Match each V to the situation it describes.`,
      pairs: [[String.raw`Volume`, 'billions of rows to store and process'], [String.raw`Variety`, 'tables, JSON, text and images in one project'], [String.raw`Velocity`, 'sensor readings arriving 1,000 times per second'], [String.raw`Veracity`, 'how far the data can be trusted']],
      explain: String.raw`Volume is amount, Variety is diversity of types and structures, Velocity is the rate of arrival, Veracity is trustworthiness. (The fifth V, Value, is the use that justifies collecting the data.)` },

    { id: 'l2-q03', section: 's1', type: 'tf', difficulty: 2,
      q: String.raw`If a path is not excluded in <code>robots.txt</code>, collecting it automatically is therefore permitted.`,
      answer: false,
      explain: String.raw`robots.txt (RFC 9309) only states which paths automated clients are <em>requested</em> to avoid. It is not an access authorisation: terms of service, copyright, database rights and data-protection law still apply.` },

    { id: 'l2-q04', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`A site has no API or download. Its <code>robots.txt</code> allows the page, but its terms of service forbid automated collection. What does the lecture's decision chart say?`,
      options: [String.raw`Scrape, because robots.txt allows the page`, String.raw`Permission is required before collecting`, String.raw`Withhold collection because robots.txt excludes the path`, String.raw`Scrape slowly to avoid being noticed`],
      answer: 1,
      explain: String.raw`The check "terms prohibit automated collection" leads to <em>permission required</em>. Option one confuses robots.txt with authorisation; option three is a different check (a crawler rule that does exclude the path).` },

    { id: 'l2-q05', section: 's1', type: 'multi', difficulty: 2,
      q: String.raw`Which behaviours characterise a <em>compliant</em> scraper?`,
      options: [String.raw`Limits its request rate`, String.raw`Identifies itself to the server`, String.raw`Caches responses instead of re-downloading`, String.raw`Ignores robots.txt when the data are publicly visible`],
      answer: [0, 1, 2],
      explain: String.raw`Rate limiting, self-identification and caching are the lecture's listed practices (and the decision is recorded). Ignoring robots.txt is not compliant; "publicly visible" does not authorise reuse.` },

    { id: 'l2-q06', section: 's1', type: 'order', difficulty: 2,
      q: String.raw`Put the checks before scraping a site in the order of the lecture's flowchart.`,
      items: [String.raw`Does a suitable API, feed or download exist?`, String.raw`Does robots.txt exclude the path?`, String.raw`Do the terms prohibit automated collection?`, String.raw`Are personal data involved?`],
      explain: String.raw`First look for a preferred channel, then the crawler rule, then the terms, then the legal basis for personal data. Only if none fires is scraping an option.` },

    { id: 'l2-q07', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`The cached format facets of the Macedonian open-data portal show CSV 461, XLSX 451, XLS 89, PDF 42, DOC 27, XML 18, JSON 7. What is the right conclusion?`,
      options: [String.raw`Public data mostly arrive as flat tables (CSV and spreadsheets); JSON is uncommon`, String.raw`JSON is the dominant open-data format`, String.raw`The portal holds exactly 1,095 distinct resources`, String.raw`PDF is the preferred analytical format`],
      answer: 0,
      explain: String.raw`CSV and spreadsheets dominate. The facet counts may overlap across spellings and formats, so they are <em>not</em> counts of distinct resources (the third option).` },

    { id: 'l2-q08', section: 's1', type: 'open', difficulty: 3,
      q: String.raw`Exam question: "A student argues that because a web page is publicly accessible, any data on it may be scraped and republished." Evaluate this claim.`,
      model: String.raw`Technical accessibility alone does not authorise reuse. Before scraping one must check, in order: whether an API, feed or download exists (preferred); whether robots.txt requests that the path is avoided (a request to automated clients, not an authorisation); whether the terms of service forbid automated collection or reuse (then permission is required); and whether personal data are involved (then a legal basis under GDPR/LPDP and data minimisation are needed). Copyright and database rights apply to the content as well. A compliant scraper limits its request rate, identifies itself, caches responses and records the decision so that it can be justified later.` },

    /* ---------------- s2 ---------------- */
    { id: 'l2-q09', section: 's2', type: 'match', difficulty: 2,
      q: String.raw`Match each variable to its level of measurement.`,
      pairs: [[String.raw`Payment type coded 1 = card, 2 = cash`, 'Nominal'], [String.raw`Customer rating 1 to 5 stars`, 'Ordinal'], [String.raw`Calendar year`, 'Interval'], [String.raw`Trip distance in km`, 'Ratio']],
      explain: String.raw`Codes are just labels (nominal). Ratings are ordered but gaps are not guaranteed equal (ordinal). A year has meaningful differences but no true zero (interval). Distance has a true zero, so ratios make sense (ratio).` },

    { id: 'l2-q10', section: 's2', type: 'mc', difficulty: 2,
      q: String.raw`Why is 20 °C <em>not</em> "twice as warm" as 10 °C?`,
      options: [String.raw`Celsius is an interval scale: its zero is a convention, not "no temperature"`, String.raw`Temperature is an ordinal variable`, String.raw`Celsius cannot be subtracted`, String.raw`Because temperature is a categorical variable`],
      answer: 0,
      explain: String.raw`Interval scales support differences but not ratios because they lack a true zero. In kelvin (a ratio scale) the ratio would be 293.15/283.15, about 1.04.` },

    { id: 'l2-q11', section: 's2', type: 'tf', difficulty: 1,
      q: String.raw`The <em>dimension</em> of a tabular data set is the number of rows (observations).`,
      answer: false,
      explain: String.raw`Dimension is the number of <strong>variables</strong> (columns). The taxi data have 20 of them, and 3,475,226 rows.` },

    { id: 'l2-q12', section: 's2', type: 'match', difficulty: 2,
      q: String.raw`Match each data-quality problem with the dimension it violates.`,
      pairs: [[String.raw`Passenger count missing`, 'Completeness'], [String.raw`An undefined payment code`, 'Validity'], [String.raw`Drop-off time before pick-up time`, 'Consistency'], [String.raw`The same trip stored twice`, 'Uniqueness'], [String.raw`A distance typed as 32 instead of 3.2`, 'Accuracy'], [String.raw`A register that is updated only yearly`, 'Timeliness']],
      explain: String.raw`Completeness: required values present. Validity: conforms to types and ranges/codebook. Consistency: related values agree. Uniqueness: each entity once. Accuracy: matches the real world. Timeliness: recent enough for the purpose.` },

    { id: 'l2-q13', section: 's2', type: 'mc', difficulty: 3,
      q: String.raw`A trip distance of 3.2 km was recorded as 32 km. It is within the allowed range of 0 to 500 km. Which dimension is violated?`,
      options: [String.raw`Accuracy`, String.raw`Validity`, String.raw`Completeness`, String.raw`Timeliness`],
      answer: 0,
      explain: String.raw`The value passes every rule (valid, present) but does not correspond to the real world: an accuracy problem. Validity would be violated by an out-of-range or undefined value.` },

    { id: 'l2-q14', section: 's2', type: 'multi', difficulty: 2,
      q: String.raw`Which operations or summaries are meaningful for an <strong>ordinal</strong> variable such as education level?`,
      options: [String.raw`Testing equality`, String.raw`Comparing with &lt; and &gt;`, String.raw`The median`, String.raw`Computing ratios ("twice as educated")`],
      answer: [0, 1, 2],
      explain: String.raw`Ordinal values can be compared for equality and order, so the mode and median are meaningful. Differences and ratios are not (gaps between levels are not defined).` },

    { id: 'l2-q15', section: 's2', type: 'num', difficulty: 3,
      q: String.raw`A table has 5 rows, an <code>id</code> column and 4 month columns (Jan–Apr). How many rows does <code>df.melt(id_vars="id")</code> return?`,
      answer: 20, tol: 0,
      explain: String.raw`<code>melt</code> stacks the 4 month columns for every row: \(5 \times 4 = 20\) rows, with columns <code>id</code>, <code>variable</code>, <code>value</code>.` },

    { id: 'l2-q16', section: 's2', type: 'fill', difficulty: 2,
      q: String.raw`Complete the reshape so that the old column headers go into a column called <code>Day</code>.`,
      code: String.raw`tidy = (messy.rename_axis("Time").reset_index()
              .melt(id_vars="Time", ____="Day", value_name="Number"))`,
      answers: ['var_name'],
      explain: String.raw`<code>var_name</code> names the column that receives the old headers; <code>value_name</code> names the column that receives the cell values.` },

    { id: 'l2-q17', section: 's2', type: 'open', difficulty: 3,
      q: String.raw`Exam question: a report has one row per product and the columns <code>sales_2023</code>, <code>sales_2024</code>. State the three rules of tidy data, explain why this table is not tidy and show the tidy version (code).`,
      model: String.raw`Tidy data (Wickham): each variable is a column, each observation is a row, each type of observational unit is a table. Here "year" is a variable but its values (2023, 2024) are stored in the column headers, so one observation (product, year) is spread over several columns. Tidy form: <code>df.melt(id_vars="product", var_name="year", value_name="sales")</code>, giving columns product, year, sales with one row per product-year pair. <code>pivot</code> reverses it when each product-year pair is unique.` },

    /* ---------------- s3 ---------------- */
    { id: 'l2-q18', section: 's3', type: 'mc', difficulty: 1,
      q: String.raw`Which pair lists a row-oriented and a column-oriented format?`,
      options: [String.raw`CSV, Parquet`, String.raw`Parquet, CSV`, String.raw`JSON Lines, CSV`, String.raw`Parquet, Parquet (Zstd)`],
      answer: 0,
      explain: String.raw`CSV (and JSON Lines) store records one after another; Parquet groups values by column.`, keepOrder: true },

    { id: 'l2-q19', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`Why is a columnar format such as Parquet well suited to computing the average of one column in a wide table?`,
      options: [String.raw`Only the needed column chunks are read, other columns are skipped, and similar values compress well`, String.raw`It stores data as human-readable text`, String.raw`It guarantees database transactions`, String.raw`It stores each record contiguously, so one read returns a whole record`],
      answer: 0,
      explain: String.raw`A query on one column reads one column chunk per row group and skips the rest. The last option describes a <em>row</em>-oriented layout, which favours reading whole records.` },

    { id: 'l2-q20', section: 's3', type: 'tf', difficulty: 2,
      q: String.raw`Because Parquet is a binary columnar format, a Parquet file provides database transactions.`,
      answer: false,
      explain: String.raw`File formats alone do not provide transactions (atomic, isolated concurrent updates); that is a feature of database systems.` },

    { id: 'l2-q21', section: 's3', type: 'num', difficulty: 2,
      q: String.raw`The CSV file is 377 MB and the Zstd-compressed Parquet file 59 MB. How many times larger is the CSV? Round to one decimal.`,
      answer: 6.4, tol: 0.1, unit: '×',
      explain: String.raw`\(377/59 = 6.39 \approx 6.4\). (The lecture quotes 6.4 times, with the load-time ratio of about 91: 2.69 s against 0.03 s.)` },

    { id: 'l2-q22', section: 's3', type: 'multi', difficulty: 2,
      q: String.raw`Which are reasons why loading the Parquet file in pandas was much faster than loading the CSV?`,
      options: [String.raw`Binary, typed storage needs no text parsing`, String.raw`Compression: similar values within a column pack well and are cheap to read`, String.raw`Parquet is human-readable`, String.raw`pandas reads only the columns it needs even when all columns are requested`],
      answer: [0, 1],
      explain: String.raw`Typed binary storage (no text parsing) and compression explain the faster load. Human readability is a CSV advantage, not a speed advantage. Column skipping helps only when a query asks for a few columns; in the lecture's measurement, loading all columns of the Parquet file took 0.03 s, the same as loading 3 columns. (One local experiment, not a general guarantee.)` },

    { id: 'l2-q23', section: 's3', type: 'mc', difficulty: 3,
      q: String.raw`An application stores customer orders and must frequently read or append <em>one complete order record</em> at a time. Which layout is the natural fit?`,
      options: [String.raw`Row-oriented: a whole record is contiguous`, String.raw`Column-oriented: all values of one column are contiguous`, String.raw`Neither; layout does not matter`, String.raw`Column-oriented, because it is always faster`],
      answer: 0,
      explain: String.raw`Whole-record access is exactly what a row layout gives in one contiguous read. Columnar layouts shine for analytical queries touching a few columns of many rows; "always faster" is false.` },

    { id: 'l2-q24', section: 's3', type: 'open', difficulty: 3,
      q: String.raw`Exam question: Explain why columnar storage suits analysis, and when CSV is still a reasonable choice. Use the lecture's measurements.`,
      model: String.raw`Analytical queries usually touch a few columns of very many rows. In a columnar file (Parquet) the values of each column are stored together, so a query reads only the needed column chunks and skips the rest; values of one column are similar, so they compress well; the data are typed binary, so no text parsing is needed. In the lecture's experiment the 377 MB CSV became 59 MB as Zstd Parquet (6.4 times smaller), pandas loaded the CSV in 2.69 s against 0.03 s for Parquet (about 91 times), and a DuckDB aggregate took 0.22 s on CSV against 0.01 s on Parquet. CSV remains reasonable for small tables, for exchange with any tool, for human inspection and for appending whole records; the ratios are from one local experiment and are not general guarantees.` },

    /* ---------------- s4 ---------------- */
    { id: 'l2-q25', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`For the DataFrame below, what does the expression return?`,
      code: String.raw`df = pd.DataFrame({"city": ["Skopje", "Bitola", "Ohrid", "Skopje", "Bitola"],
                   "age":  [34, 41, 29, 23, 52],
                   "inc":  [900, 700, 650, 500, 1100]}, index=list("abcde"))
df.loc["b":"d", "age"].tolist()`,
      options: ['[41, 29, 23]', '[41, 29]', '[34, 41, 29]', '[29, 23]'],
      answer: 0,
      explain: String.raw`<code>.loc</code> slices by label and includes <strong>both ends</strong>: rows b, c, d, ages 41, 29, 23. (<code>.iloc[1:3]</code> would exclude the end and give only two rows.)` },

    { id: 'l2-q26', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`Which expression correctly selects rows with <code>age &gt; 25</code> and <code>inc &gt;= 700</code>?`,
      options: [String.raw`<code>df[(df.age &gt; 25) &amp; (df.inc &gt;= 700)]</code>`, String.raw`<code>df[df.age &gt; 25 and df.inc &gt;= 700]</code>`, String.raw`<code>df[df.age &gt; 25 &amp; df.inc &gt;= 700]</code>`, String.raw`<code>df[(df.age &gt; 25) + (df.inc &gt;= 700)]</code>`],
      answer: 0,
      explain: String.raw`Masks are combined element-wise with <code>&amp;</code>, and each comparison needs parentheses. <code>and</code> and the unparenthesised version both fail with "The truth value of a Series is ambiguous" (<code>&amp;</code> binds tighter than the comparison operators). The last one is not a logical and.` },

    { id: 'l2-q27', section: 's4', type: 'num', difficulty: 3,
      q: String.raw`Using the DataFrame from the previous question, what is the first number printed by <code>df.groupby("city")["inc"].mean()</code> for the city <strong>Bitola</strong>?`,
      answer: 900, tol: 0,
      explain: String.raw`Bitola appears in rows b (700) and e (1100): \((700+1100)/2 = 900\).` },

    { id: 'l2-q28', section: 's4', type: 'fill', difficulty: 2,
      q: String.raw`Keep every order and put <code>NaN</code> in <code>Region</code> for clients missing from the lookup (as Ana Ilievska in the lecture).`,
      code: String.raw`pd.merge(orders, regions, on="Client", how="____", indicator=True)`,
      answers: ['left', '"left"'],
      explain: String.raw`<code>how="left"</code> keeps all rows of the left table; unmatched ones get NaN and <code>_merge = left_only</code>. <code>inner</code> would drop Ana.` },

    { id: 'l2-q29', section: 's4', type: 'num', difficulty: 3,
      q: String.raw`Left table keys: 1, 1, 2, 3. Right table keys: 1, 1, 1, 2, 4. How many rows does <code>left.merge(right, on="k", how="inner")</code> return?`,
      answer: 7, tol: 0,
      explain: String.raw`Key 1: \(2\times 3 = 6\) rows; key 2: \(1\times 1 = 1\) row; keys 3 and 4 have no partner. Total 7. (A left join would give 8, right 8, outer 9.)` },

    { id: 'l2-q30', section: 's4', type: 'num', difficulty: 3,
      q: String.raw`Same tables (left 1, 1, 2, 3; right 1, 1, 1, 2, 4). How many rows does <code>how="outer"</code> return?`,
      answer: 9, tol: 0,
      explain: String.raw`Matched part 7, plus the unmatched left row (key 3) and the unmatched right row (key 4): \(7+1+1=9\).` },

    { id: 'l2-q31', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`A fare table has T1 (fare 10) and T2 (fare 20). A tag table has two rows for T1 (<code>airport</code>, <code>card</code>) and none for T2. After <code>fares.merge(tags, how="left", on="trip_id")</code>, what does <code>sum(fare)</code> give and why?`,
      options: [String.raw`40: T1 is matched twice, so its fare is counted twice`, String.raw`30: a left join never changes the row count`, String.raw`10: only matched rows survive`, String.raw`20: duplicates are removed automatically`],
      answer: 0,
      explain: String.raw`The tag table is one-to-many for T1, so the result has 3 rows (T1/airport, T1/card, T2/NaN) and the sum becomes 10+10+20 = 40. A left join keeps every left row <em>at least once</em>, not exactly once.` },

    { id: 'l2-q32', section: 's4', type: 'fill', difficulty: 3,
      q: String.raw`Trips (many rows per zone) are joined to a zone lookup that must have one row per zone. Make pandas stop with a <code>MergeError</code> if a zone is listed twice.`,
      code: String.raw`m = jan.merge(zones, how="left", left_on="PULocationID", right_on="LocationID",
              validate="____")`,
      answers: ['many_to_one', 'm:1'],
      explain: String.raw`<code>validate="many_to_one"</code> requires the key to be unique in the <em>right</em> (lookup) table. If zone 132 appeared twice pandas raises <code>MergeError: Merge keys are not unique in right dataset</code> instead of silently duplicating trips.` },

    { id: 'l2-q33', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`A group of fares is <code>[10.0, NaN]</code>. What do <code>"size"</code>, <code>"count"</code> and <code>"mean"</code> return in <code>agg</code>?`,
      options: ['2, 1, 10.0', '1, 1, 10.0', '2, 2, NaN', '1, 2, 5.0'],
      answer: 0,
      explain: String.raw`<code>size</code> counts rows including missing values (2); <code>count</code> counts non-missing values (1); <code>mean</code> skips NaN, so 10/1 = 10.0.` },

    { id: 'l2-q34', section: 's4', type: 'fill', difficulty: 3,
      q: String.raw`Group trips by the hour of the pick-up time. Complete the accessor.`,
      code: String.raw`t = trips["tpep_pickup_datetime"]
by_hour = jan.groupby(t.dt.____.rename("pickup_hour"))["fare_amount"].mean()`,
      answers: ['hour'],
      explain: String.raw`The <code>.dt</code> accessor exposes datetime parts: <code>.dt.hour</code>, <code>.dt.dayofweek</code>, <code>.dt.month</code> and so on. The result has 24 groups (0 to 23).` },

    { id: 'l2-q35', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`What does this print?`,
      code: String.raw`print((df.age > 30).sum(), (df.age > 30).mean())   # df as in the first question: ages 34, 41, 29, 23, 52`,
      options: ['3 0.6', '3 3', '2 0.4', '0.6 3'],
      answer: 0,
      explain: String.raw`The mask is <code>[True, True, False, False, True]</code>. <code>sum()</code> counts the Trues (3); <code>mean()</code> is the share of Trues, \(3/5 = 0.6\).` },

    { id: 'l2-q36', section: 's4', type: 'tf', difficulty: 2,
      q: String.raw`<code>pd.concat([jan, feb], ignore_index=True)</code> aligns the frames by column name, fills a column that exists in only one of them with NaN, and renumbers the rows.`,
      answer: true,
      explain: String.raw`<code>concat</code> stacks frames along the rows and aligns on column names; missing columns become NaN; <code>ignore_index=True</code> renumbers 0 … n-1. <code>merge</code>, in contrast, combines <em>columns</em> on key values.` },

    /* ---------------- s5 ---------------- */
    { id: 'l2-q37', section: 's5', type: 'mc', difficulty: 3,
      q: String.raw`pandas 3. What does the last line print?`,
      code: String.raw`df = pd.DataFrame({"sex": ["F", "M", "F"], "age": [34, 150, 29]})
mask = df.age > 100
df["age"][mask] = 0
print(df.age.tolist())`,
      options: ['[34, 150, 29]', '[34, 0, 29]', '[0, 0, 0]', 'It raises a KeyError'],
      answer: 0,
      explain: String.raw`Chained assignment indexes twice; under Copy-on-Write the write lands on a temporary copy, so <code>df</code> does not change (pandas 3 warns with <code>ChainedAssignmentError</code>). The fix is <code>df.loc[mask, "age"] = 0</code>, which gives <code>[34, 0, 29]</code>.` },

    { id: 'l2-q38', section: 's5', type: 'fill', difficulty: 2,
      q: String.raw`Replace the implausible ages by 0 in a single indexing step on the table itself.`,
      code: String.raw`df.____[df.age > 100, "age"] = 0`,
      answers: ['loc'],
      explain: String.raw`<code>df.loc[rows, column] = value</code> selects rows and column in one step on <code>df</code> itself, so it is written to the original even under Copy-on-Write.` },

    { id: 'l2-q39', section: 's5', type: 'tf', difficulty: 2,
      q: String.raw`In pandas 3, after <code>sub = df[["sex", "age"]]</code> and <code>sub.loc[:, "age"] = 0</code>, the column <code>df["age"]</code> is also zero.`,
      answer: false,
      explain: String.raw`Copy-on-Write: every subset behaves as a copy. The write to <code>sub</code> triggers a physical copy of the shared data; the parent stays unchanged.` },

    { id: 'l2-q40', section: 's5', type: 'fill', difficulty: 2,
      q: String.raw`The column <code>age</code> contains the text "n/a". Convert it to numbers, turning unparseable entries into NaN.`,
      code: String.raw`age = pd.to_numeric(df.age, errors="____")`,
      answers: ['coerce'],
      explain: String.raw`<code>errors="coerce"</code> turns invalid entries into NaN (the default <code>"raise"</code> would stop). The NaN is then a missing value to be treated deliberately.` },

    { id: 'l2-q41', section: 's5', type: 'mc', difficulty: 2,
      q: String.raw`Younger respondents skip the income question more often; age is recorded for everybody. What is the missingness mechanism?`,
      options: [String.raw`MAR: missingness depends on an observed variable`, String.raw`MCAR: missingness is independent of everything`, String.raw`MNAR: missingness depends on the unobserved income itself`, String.raw`None: income is simply unreliable`],
      answer: 0,
      explain: String.raw`Missingness is explained by <em>observed</em> age: MAR (the lecture's example). If instead high earners hid their income because of its value, it would be MNAR.` },

    { id: 'l2-q42', section: 's5', type: 'match', difficulty: 2,
      q: String.raw`Name the mechanism of each situation.`,
      pairs: [[String.raw`A value is lost when a coin lands heads`, 'MCAR'], [String.raw`Younger respondents skip the income question`, 'MAR'], [String.raw`Patients leave a trial because of an unmeasured side effect`, 'MNAR'], [String.raw`A server crash deletes random rows`, 'MCAR']],
      explain: String.raw`MCAR: independent of observed and unobserved values. MAR: depends only on observed variables. MNAR: depends on the unobserved value even after conditioning on observed ones.` },

    { id: 'l2-q43', section: 's5', type: 'mc', difficulty: 3,
      q: String.raw`Which treatment is appropriate when missingness is MNAR?`,
      options: [String.raw`Explicit assumptions plus a sensitivity analysis (shift the assumed missing values and report how conclusions change)`, String.raw`Ordinary mean imputation, which removes the bias`, String.raw`Adding a missing-value indicator column is enough`, String.raw`Listwise deletion, which is always unbiased`],
      answer: 0,
      explain: String.raw`Under MNAR the observed data alone do not identify the missing distribution, so ordinary MAR imputation need not reduce the bias and an indicator alone is not enough. External information, explicit assumptions and sensitivity analysis are needed.` },

    { id: 'l2-q44', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`Incomes 100, 200, 300 are observed and two more values are missing; both gaps are filled with the observed mean. What is the sample standard deviation (ddof = 1) of the five values? Round to one decimal.`,
      answer: 70.7, tol: 0.1,
      explain: String.raw`Observed mean 200 (SD 100). Filled values: 100, 200, 300, 200, 200, mean 200. Squared deviations sum to 20000, divided by \(n-1=4\) gives 5000, SD \(=\sqrt{5000}=70.7\). The imputed points add nothing to the spread, so the SD <em>shrinks</em>.` },

    { id: 'l2-q45', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`Ages: 22, 25, 26, 28, 29, 31, 33, 35, 90 (pandas quartiles \(Q_1=26\), \(Q_3=33\)). What is the <strong>upper fence</strong> of the IQR rule?`,
      answer: 43.5, tol: 0.05,
      explain: String.raw`IQR \(=33-26=7\). Upper fence \(=Q_3+1.5\cdot IQR = 33+10.5 = 43.5\). So 90 is an outlier (the lower fence is \(26-10.5=15.5\)).` },

    { id: 'l2-q46', section: 's5', type: 'mc', difficulty: 3,
      q: String.raw`For the values 2, 3, 4, 5, 6, 10, 100 the mean is 18.57 and the sample SD is 36.0. Which statement is correct?`,
      options: [String.raw`The IQR rule flags 100 but the three-sigma rule does not, because 100 inflates the SD (\(z=2.26\))`, String.raw`Both rules flag 100`, String.raw`Neither rule flags 100`, String.raw`The three-sigma rule flags 100 but the IQR rule does not`],
      answer: 0,
      explain: String.raw`IQR: \(Q_1=3.5\), \(Q_3=8\), IQR 4.5, upper fence 14.75, so 100 is flagged. z-score: \((100-18.57)/36.0=2.26<3\), so it hides behind the very SD it inflated. Quartile-based rules are robust to this.` },

    { id: 'l2-q47', section: 's5', type: 'tf', difficulty: 2,
      q: String.raw`Capping (winsorisation) at 10 changes 2, 3, 4, 5, 6, 10, 100 into 2, 3, 4, 5, 6, 10, 10 and so reduces the sample size.`,
      answer: false,
      explain: String.raw`Capping keeps all rows and changes the recorded value; <em>removal</em> deletes the row and changes the sample size (and who is represented). A log transformation keeps all rows too: \(\log_{10}100=2\).` },

    { id: 'l2-q48', section: 's5', type: 'order', difficulty: 2,
      q: String.raw`Order a sensible cleaning pipeline for a raw column of ages and cities.`,
      items: [String.raw`Strip whitespace and unify case/spelling`, String.raw`Convert types (e.g. "n/a" to NaN)`, String.raw`Flag impossible values (age 150) as missing`, String.raw`Decide how to treat the gaps (delete or impute) according to the mechanism`],
      explain: String.raw`Make text consistent so categories can be grouped, convert types so numbers are numbers, mark implausible values, and only then decide on treatment. Each step is code so it can be replayed on new data.` },

    { id: 'l2-q49', section: 's5', type: 'open', difficulty: 3,
      q: String.raw`Exam question: A survey records age and income. Income is missing for 30 % of respondents. Describe how you would find out whether the missingness is MCAR, MAR or MNAR, and what you would do in each case.`,
      model: String.raw`Compare respondents with and without income on observed variables (age, group, region). If the missing share depends on observed variables, it is at least not MCAR; MAR is an assumption that cannot be tested from the observed data alone. MCAR (e.g. random losses): deletion is acceptable, with the information loss reported; complete-case means are unbiased. MAR (e.g. young respondents skip): the complete-case mean can be biased; use imputation or weighting conditioning on the observed predictors (check overlap: subgroups with no observed incomes need extrapolation), fitted within training folds for predictive tasks. MNAR (e.g. high earners hide income): observed data do not identify the missing distribution; use external information, explicit assumptions and a sensitivity analysis. In all cases note that mean imputation shrinks the variance and distorts correlations.` },

    { id: 'l2-q50', section: 's5', type: 'multi', difficulty: 2,
      q: String.raw`Which statements about outliers are correct?`,
      options: [String.raw`A flagged point is a candidate for investigation, not proof of an error`, String.raw`It may be a data error, a fraud case or the first member of a new cluster`, String.raw`Cap thresholds are learned on training data and reused unchanged on new data`, String.raw`Outliers should always be removed before modelling`],
      answer: [0, 1, 2],
      explain: String.raw`Examine before treating; anomalies can be the most informative rows. Thresholds belong to the training data. "Always remove" is wrong: valid extreme cases are retained unless the intended population excludes them.` },

    /* ---------------- s6 ---------------- */
    { id: 'l2-q51', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`Which encoding is appropriate for the nominal feature <code>city</code> (Skopje, Bitola, Ohrid, Tetovo, Prilep) used in a linear model?`,
      options: [String.raw`One-hot: one binary column per city`, String.raw`Integer codes 0 to 4, because they save columns`, String.raw`Binary encoding, because shared bits express similarity between cities`, String.raw`Leave it as text`],
      answer: 0,
      explain: String.raw`One-hot introduces no false order. Integer codes would make Prilep "greater" than Skopje; the shared bits of binary encoding create artificial similarities with no semantic meaning.` },

    { id: 'l2-q52', section: 's6', type: 'num', difficulty: 2,
      q: String.raw`How many columns does binary encoding need for 9 categories?`,
      answer: 4, tol: 0,
      explain: String.raw`\(\lceil \log_2 9 \rceil = \lceil 3.17 \rceil = 4\). (The lecture's five cities need \(\lceil\log_2 5\rceil = 3\) bits.)` },

    { id: 'l2-q53', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`Why encode the hour of day as \(\sin(2\pi h/24)\) and \(\cos(2\pi h/24)\)?`,
      options: [String.raw`So that 23:00 lies close to 00:00, as on a clock`, String.raw`To make the feature binary`, String.raw`To remove the time zone`, String.raw`To reduce the number of rows`],
      answer: 0,
      explain: String.raw`Hours are cyclical. As raw integers 23 and 0 are far apart; on the (sin, cos) circle they are neighbours: \((-0.26, 0.97)\) and \((0, 1)\).` },

    { id: 'l2-q54', section: 's6', type: 'num', difficulty: 3,
      q: String.raw`A training column has mean 50 and standard deviation 10, minimum 20 and maximum 120. What is the min-max scaled value of 45? Give two decimals.`,
      answer: 0.25, tol: 0.005,
      explain: String.raw`\(x' = (45-20)/(120-20) = 25/100 = 0.25\). (Its z-score would be \((45-50)/10=-0.5\).)` },

    { id: 'l2-q55', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`The values 20, 30, 40, 50, 60 are changed to 20, 30, 40, 50, 200. What happens to min-max scaling of 20, 30, 40, 50?`,
      options: [String.raw`They are crushed into the interval [0, 0.17] because the outlier sets the range`, String.raw`They are unchanged`, String.raw`They move to the upper half of [0, 1]`, String.raw`They become negative`],
      answer: 0,
      explain: String.raw`Range is now 180: the four values map to 0, 0.056, 0.111, 0.167 while 200 maps to 1. One extreme value sets the range, so min-max scaling is sensitive to outliers.` },

    { id: 'l2-q56', section: 's6', type: 'fill', difficulty: 2,
      q: String.raw`The scaler must learn the mean and SD from the training rows only. Fill in the blank for the test set.`,
      code: String.raw`scaler = StandardScaler()
X_train_s = scaler.fit_transform(X_train)
X_test_s  = scaler.____(X_test)`,
      answers: ['transform'],
      explain: String.raw`<code>transform</code> reuses the training \(\mu\) and \(\sigma\) unchanged. Calling <code>fit_transform</code> on the test set would leak test information and use different parameters.` },

    { id: 'l2-q57', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`Which of these records is personal data under the GDPR?`,
      options: [String.raw`A licence plate together with timestamps of passing a toll gate`, String.raw`The average temperature of Skopje in January`, String.raw`A count of trips per hour`, String.raw`The number of rows in a file`],
      answer: 0,
      explain: String.raw`Personal data relate to an identified or <em>identifiable</em> person, directly or indirectly: a licence plate (like an EMBG or a precise trip start and end point) singles a person out even without a name. Aggregates such as averages and counts do not.` },

    { id: 'l2-q58', section: 's6', type: 'match', difficulty: 2,
      q: String.raw`Match each licence to its condition.`,
      pairs: [[String.raw`CC0 1.0`, 'Reuse without attribution'], [String.raw`CC BY 4.0`, 'Attribution required, commercial use allowed'], [String.raw`ODC-ODbL 1.0`, 'Attribution plus share-alike for the database'], [String.raw`CC BY-NC 4.0`, 'Non-commercial use only']],
      explain: String.raw`CC0 / PDDL: no attribution needed. CC BY: attribution. ODbL: attribution and share-alike. CC BY-NC is restricted (non-commercial) and therefore not an open-data licence. "No licence stated" means rights must be checked, not free use.` },

    { id: 'l2-q59', section: 's6', type: 'tf', difficulty: 2,
      q: String.raw`Publishing zone identifiers instead of exact coordinates in the taxi file is enough to establish that the data are anonymous.`,
      answer: false,
      explain: String.raw`The lecture notes that this alone does not establish anonymity: combined with other data a trip may still single out a person. Anonymity must be assessed, not assumed.` },

    /* ---------------- s7 ---------------- */
    { id: 'l2-q60', section: 's7', type: 'mc', difficulty: 3,
      q: String.raw`A start-up wants to train a <em>commercial</em> model on a data set with the licence CC BY-NC 4.0 that also contains personal data of customers. What is the right assessment?`,
      options: [String.raw`Not allowed as is: NC forbids commercial use, and the GDPR applies independently of the licence`, String.raw`Allowed, because attribution is given`, String.raw`Allowed, because open licences override data-protection law`, String.raw`Allowed if the data are anonymised, whatever the licence says`],
      answer: 0,
      explain: String.raw`CC BY-NC is restricted to non-commercial use; privacy rights remain independent of the licence. Attribution does not lift the NC restriction, and a licence cannot waive the GDPR.` },

    { id: 'l2-q61', section: 's7', type: 'open', difficulty: 3,
      q: String.raw`Exam question: Two tables are joined before aggregating. Describe how join cardinality can corrupt an analytical measure and which checks you apply to prevent it.`,
      model: String.raw`If a key occurs \(n_L\) times on the left and \(n_R\) times on the right the join yields \(n_L \cdot n_R\) rows for it. With a one-to-many relationship a left-table measure (e.g. fare) is repeated for each match, so sums and means are inflated (lecture: sum(fare) from 30 to 40 because T1 matched twice). Prevention: know the intended cardinality and enforce it with <code>validate="many_to_one"</code> (or one_to_one / one_to_many); check that the lookup key is unique (<code>is_unique</code>); compare row counts before and after the merge; use <code>indicator=True</code> to count unmatched rows; and aggregate the many-side to one row per key before joining when needed.` },

    { id: 'l2-q62', section: 's7', type: 'mc', difficulty: 3,
      q: String.raw`Which variable/treatment pair is correct?`,
      options: [String.raw`Star rating 1–5: ordinal, so report the median`, String.raw`Payment code 1/2/3: ratio, so report the mean`, String.raw`Year: ratio, so ratios of years are meaningful`, String.raw`City: ordinal, so integer-encode in alphabetical order`],
      answer: 0,
      explain: String.raw`Ratings are ordered labels (ordinal) whose median is meaningful. Payment codes are nominal (never average them); a year is interval (no true zero); city is nominal (one-hot, not an alphabetical integer order).` }
  ],

  flashcards: [
    { section: 's1', front: String.raw`The five Vs`, back: String.raw`Volume (amount), Variety (types/structures), Velocity (rate of arrival), Veracity (trustworthiness), Value (use that justifies collecting). A descriptive framework, not a definition or size threshold.` },
    { section: 's1', front: String.raw`Preferred order of acquisition channels`, back: String.raw`API or download first (documented contract), feed second, web scraping only when nothing suitable exists.` },
    { section: 's1', front: String.raw`Four checks before scraping, in order`, back: String.raw`1) API/feed/download exists? 2) robots.txt excludes the path? 3) Terms prohibit automated collection? 4) Personal data involved? Outcomes: preferred channel / withheld / permission required / legal basis + minimisation.` },
    { section: 's1', front: String.raw`What is robots.txt (RFC 9309)?`, back: String.raw`A file stating which paths automated clients are requested to avoid. A request, not an access authorisation.` },
    { section: 's1', front: String.raw`Habits of a compliant scraper`, back: String.raw`Limits its request rate, identifies itself, caches responses, respects copyright/database rights, records the decision.` },
    { section: 's1', front: String.raw`Python tools for API, feed, scraping`, back: String.raw`API: <code>requests</code>/<code>httpx</code>; feed: <code>feedparser</code>; scraping: <code>BeautifulSoup</code> (static HTML), <code>Playwright</code> (browser).` },
    { section: 's1', front: String.raw`Which formats dominate the Macedonian open-data portal?`, back: String.raw`CSV (461) and XLSX (451); JSON only 7. Facet counts overlap, so they are not counts of distinct resources.` },
    { section: 's2', front: String.raw`Structured vs semi-structured vs unstructured`, back: String.raw`Structured: table with a schema. Semi-structured: JSON/XML records with their own keys, optional fields, nesting. Unstructured: text, image, audio, video; structure must be extracted.` },
    { section: 's2', front: String.raw`What is the dimension of a table?`, back: String.raw`The number of variables (columns). Rows are observations. Taxi data: 20 variables.` },
    { section: 's2', front: String.raw`Four levels of measurement and central value`, back: String.raw`Nominal (mode), ordinal (median), interval (mean), ratio (mean, ratios). Each adds an operation: = then order then differences then ratios.` },
    { section: 's2', front: String.raw`Interval vs ratio`, back: String.raw`Ratio has a true zero, so ratios are meaningful (distance, count). Interval does not (°C, year): 20 °C is not twice 10 °C.` },
    { section: 's2', front: String.raw`Continuous vs discrete`, back: String.raw`Continuous: any value in an interval (distance). Discrete: separated values (number of passengers).` },
    { section: 's2', front: String.raw`Why must payment codes 0-5 not be averaged?`, back: String.raw`They are nominal labels; arithmetic on codes is meaningless.` },
    { section: 's2', front: String.raw`The six data-quality dimensions`, back: String.raw`Completeness, Validity, Accuracy, Consistency, Timeliness, Uniqueness (UK Government Data Quality Framework, 2020). Assessed per dimension, not as one score.` },
    { section: 's2', front: String.raw`Validity vs accuracy`, back: String.raw`Validity: value conforms to type/range/codebook. Accuracy: value matches the real world (32 km typed for 3.2 km is valid but inaccurate).` },
    { section: 's2', front: String.raw`Three rules of tidy data (Wickham)`, back: String.raw`Each variable is a column; each observation is a row; each type of observational unit is a table.` },
    { section: 's2', front: String.raw`melt vs pivot`, back: String.raw`<code>melt</code> turns header values into a column (wide to long). <code>pivot</code> reverses it, only if each index-column pair is unique.` },
    { section: 's3', front: String.raw`Row-oriented vs column-oriented storage`, back: String.raw`Row: records one after another (CSV, JSON Lines), good for whole records. Column: values grouped by column (Parquet), good for reading few columns and for compression.` },
    { section: 's3', front: String.raw`CSV vs Parquet: lecture numbers`, back: String.raw`377 MB vs 59 MB (Zstd), 6.4x; pandas load 2.69 s vs 0.03 s (about 91x); DuckDB aggregate 0.22 s vs 0.01 s. One experiment, not a guarantee.` },
    { section: 's3', front: String.raw`Do file formats provide transactions?`, back: String.raw`No. Transactions are a database feature.` },
    { section: 's4', front: String.raw`<code>.loc</code> vs <code>.iloc</code>`, back: String.raw`<code>.loc</code>: by label, slice includes both ends. <code>.iloc</code>: by integer position, end excluded.` },
    { section: 's4', front: String.raw`Combining boolean masks`, back: String.raw`Use <code>&amp;</code>, <code>|</code>, <code>~</code> with parentheses around each comparison: <code>(a == 1) &amp; (b &gt; 2)</code>. Not <code>and</code>/<code>or</code>.` },
    { section: 's4', front: String.raw`size vs count in groupby.agg`, back: String.raw`<code>size</code> counts rows including NaN; <code>count</code> counts non-missing. <code>mean</code> skips NaN. groupby drops rows with a missing key by default.` },
    { section: 's4', front: String.raw`merge how=`, back: String.raw`inner: matches only; left: all left rows; right: all right rows; outer: all rows of both. <code>indicator=True</code> adds <code>_merge</code> (both / left_only / right_only).` },
    { section: 's4', front: String.raw`Rows produced by a join`, back: String.raw`For each key: \(n_L\cdot n_R\). Left join adds unmatched left rows, right adds unmatched right, outer both.` },
    { section: 's4', front: String.raw`validate= in merge`, back: String.raw`<code>one_to_one</code>, <code>one_to_many</code>, <code>many_to_one</code>, <code>many_to_many</code>. Raises MergeError if keys that must be unique are not. Lookup join: <code>many_to_one</code>.` },
    { section: 's4', front: String.raw`concat vs merge`, back: String.raw`<code>concat</code> stacks rows and aligns by column name (missing columns NaN). <code>merge</code> joins columns by key values.` },
    { section: 's4', front: String.raw`New in pandas 3`, back: String.raw`Copy-on-Write is the only mode; default string dtype <code>str</code> for text.` },
    { section: 's5', front: String.raw`What does Copy-on-Write guarantee?`, back: String.raw`Every subset or derived object behaves as a copy; modifying it never changes the parent. The physical copy is deferred until a write.` },
    { section: 's5', front: String.raw`Why does <code>df["age"][mask] = 0</code> fail in pandas 3?`, back: String.raw`Chained assignment writes to a temporary copy. Use <code>df.loc[mask, "age"] = 0</code>.` },
    { section: 's5', front: String.raw`MCAR, MAR, MNAR`, back: String.raw`MCAR: missingness independent of everything. MAR: depends on observed variables only. MNAR: depends on the unobserved value itself.` },
    { section: 's5', front: String.raw`Effect of mean imputation`, back: String.raw`Keeps the mean, shrinks the SD (355 to 302 in the lecture with 26 % filled), distorts correlations; standard errors ignore the imputation uncertainty.` },
    { section: 's5', front: String.raw`Treatment per mechanism`, back: String.raw`MCAR: deletion acceptable. MAR: imputation/weighting on observed variables. MNAR: external information, assumptions, sensitivity analysis.` },
    { section: 's5', front: String.raw`IQR rule`, back: String.raw`Flag values below \(Q_1-1.5\,IQR\) or above \(Q_3+1.5\,IQR\), with IQR = Q3 - Q1. Robust.` },
    { section: 's5', front: String.raw`Three-sigma rule and its weakness`, back: String.raw`Flag \(|x-\bar{x}|&gt;3s\). Extreme values inflate the SD and hide behind it (2,3,4,5,6,10,100: z of 100 is 2.26).` },
    { section: 's5', front: String.raw`Outlier treatments`, back: String.raw`Removal (changes sample, report it), log transformation (compresses), capping/winsorisation (replaces above a threshold). Examine first; learn thresholds on training data.` },
    { section: 's6', front: String.raw`One-hot vs integer vs binary encoding`, back: String.raw`One-hot: n columns, no order (nominal). Integer: 0..n-1, only for ordinal with declared order. Binary: \(\lceil\log_2 n\rceil\) columns, artificial similarities.` },
    { section: 's6', front: String.raw`Features from a timestamp`, back: String.raw`Year, month, day, weekday, day of year, weekend, hour, seconds since midnight, working hours; sin/cos for cyclical hour; mind time zone and leakage.` },
    { section: 's6', front: String.raw`Standardisation formula`, back: String.raw`\(z=(x-\mu)/\sigma\): mean 0, SD 1. Fit \(\mu,\sigma\) on training rows only.` },
    { section: 's6', front: String.raw`Min-max formula and weakness`, back: String.raw`\(x'=(x-\min)/(\max-\min)\in[0,1]\). One extreme value sets the range, so it is sensitive to outliers.` },
    { section: 's6', front: String.raw`Which models need scaling?`, back: String.raw`Distance-based (kNN, k-means) and regularised/gradient-based models. Threshold trees keep their splits under monotone rescaling.` },
    { section: 's6', front: String.raw`Personal data (GDPR Art. 4(1))`, back: String.raw`Any information relating to an identified or identifiable natural person, directly or indirectly (name, ID number, location data, online identifier). LPDP is equivalent.` },
    { section: 's6', front: String.raw`Licences: key conditions`, back: String.raw`CC0/PDDL: no attribution. CC BY: attribution. ODbL: attribution + share-alike for the database. CC BY-NC: non-commercial only (not open). No licence: rights must be checked.` }
  ],

  glossary: [
    { term: 'Datum / data', section: 's1', def: String.raw`A datum is a recorded value or observation; data are collections of such values interpreted through context and metadata.` },
    { term: 'Metadata', section: 's1', def: String.raw`Data about data: units, definitions, collection date, licence.` },
    { term: 'Five Vs', section: 's1', def: String.raw`Volume, Variety, Velocity, Veracity, Value: a descriptive framework for large-scale data.` },
    { term: 'API', section: 's1', def: String.raw`A documented interface that returns structured data (JSON or XML) over HTTP; may require authentication, rate limits or payment.` },
    { term: 'RSS / Atom feed', section: 's1', def: String.raw`A standard XML format that publishes recent items of a site or blog.` },
    { term: 'Web scraping', section: 's1', def: String.raw`Extracting data from HTML pages written for people; last resort with technical, legal and ethical limits.` },
    { term: 'robots.txt', section: 's1', def: String.raw`File (RFC 9309) listing paths that automated clients are requested to avoid; not an access authorisation.` },
    { term: 'Open data', section: 's1', def: String.raw`Data that anyone may access, use, modify and share under an open licence or public-domain status.` },
    { term: 'Schema', section: 's2', def: String.raw`Declaration of field names, types and constraints (and nullability).` },
    { term: 'Semi-structured data', section: 's2', def: String.raw`Records that carry their own keys, with optional or nested fields (JSON, XML).` },
    { term: 'Observation / variable', section: 's2', def: String.raw`A row is an observation of one object or event; a column is a variable (attribute, feature).` },
    { term: 'Dimension', section: 's2', def: String.raw`The number of variables (columns) of a table.` },
    { term: 'Level of measurement', section: 's2', def: String.raw`Nominal, ordinal, interval or ratio (Stevens, 1946); decides which operations are meaningful.` },
    { term: 'Ordinal variable', section: 's2', def: String.raw`Categorical variable with ordered labels, e.g. education level.` },
    { term: 'Data quality', section: 's2', def: String.raw`Fitness of data for a stated purpose, assessed per dimension: completeness, validity, accuracy, consistency, timeliness, uniqueness.` },
    { term: 'Tidy data', section: 's2', def: String.raw`Each variable a column, each observation a row, each type of observational unit a table (Wickham, 2014).` },
    { term: 'Melt', section: 's2', def: String.raw`Reshape from wide to long: header values become a column (<code>DataFrame.melt</code>).` },
    { term: 'Row-oriented storage', section: 's3', def: String.raw`Records stored one after another (CSV, JSON Lines).` },
    { term: 'Column-oriented storage', section: 's3', def: String.raw`Values grouped by column within row groups (Parquet); reads selected columns, compresses well.` },
    { term: 'Parquet', section: 's3', def: String.raw`Columnar binary file format with typed columns and compression (Snappy, Zstd).` },
    { term: 'DataFrame', section: 's4', def: String.raw`pandas table of labelled columns sharing one index; each column is a Series of one dtype.` },
    { term: 'Boolean mask', section: 's4', def: String.raw`A True/False Series aligned on the index, used to select rows.` },
    { term: 'groupby', section: 's4', def: String.raw`Split rows by key, apply a summary, combine into one row per group (<code>agg</code>).` },
    { term: 'merge', section: 's4', def: String.raw`Combine columns of two tables on matching keys; <code>how</code> chooses which unmatched rows survive.` },
    { term: 'Join cardinality', section: 's4', def: String.raw`One-to-one, one-to-many, many-to-one, many-to-many: determined by key multiplicity on each side; can duplicate measures.` },
    { term: 'Copy-on-Write', section: 's5', def: String.raw`pandas 3 semantics: every subset behaves as a copy; the physical copy happens at the first write.` },
    { term: 'Chained assignment', section: 's5', def: String.raw`Indexing twice before assigning (<code>df["a"][mask] = 0</code>); writes to a temporary copy and has no effect in pandas 3.` },
    { term: 'Codebook', section: 's5', def: String.raw`List of the allowed values of each column, distinguishing valid, unknown and inapplicable values.` },
    { term: 'MCAR', section: 's5', def: String.raw`Missing completely at random: missingness independent of observed and unobserved values.` },
    { term: 'MAR', section: 's5', def: String.raw`Missing at random: missingness depends only on observed variables.` },
    { term: 'MNAR', section: 's5', def: String.raw`Missing not at random: missingness depends on the unobserved value itself.` },
    { term: 'Listwise deletion', section: 's5', def: String.raw`Dropping every row that contains a gap.` },
    { term: 'Mean imputation', section: 's5', def: String.raw`Filling a numerical gap with the observed column mean; shrinks the spread.` },
    { term: 'Sensitivity analysis', section: 's5', def: String.raw`Shifting assumed missing values and reporting how conclusions change (for MNAR).` },
    { term: 'Outlier', section: 's5', def: String.raw`An observation distant from the others or produced by a different process.` },
    { term: 'IQR rule', section: 's5', def: String.raw`Flag values outside \([Q_1-1.5\,IQR,\ Q_3+1.5\,IQR]\).` },
    { term: 'Winsorisation (capping)', section: 's5', def: String.raw`Replacing values above (or below) a threshold by the threshold.` },
    { term: 'One-hot encoding', section: 's6', def: String.raw`One binary column per category with a 1 for the observed category.` },
    { term: 'Binary encoding', section: 's6', def: String.raw`Zero-based category code written in base 2 across \(\lceil\log_2 n\rceil\) columns.` },
    { term: 'Proxy encoding', section: 's6', def: String.raw`Replacing a category by a meaningful number associated with it (GDP, coordinates, frequency).` },
    { term: 'Standardisation', section: 's6', def: String.raw`\(z=(x-\mu)/\sigma\): rescaling to mean 0 and SD 1.` },
    { term: 'Min-max scaling', section: 's6', def: String.raw`\(x'=(x-\min)/(\max-\min)\): mapping training values to [0, 1].` },
    { term: 'GDPR', section: 's6', def: String.raw`Regulation (EU) 2016/679 on personal data; the Macedonian LPDP (OG 42/2020) is equivalent.` },
    { term: 'Anonymisation', section: 's6', def: String.raw`Removing identifiability so that a person can no longer be singled out; pseudonymised data remain personal data.` },
    { term: 'Data licence', section: 's6', def: String.raw`Terms for reuse of data: CC0, CC BY, ODbL (share-alike), CC BY-NC (non-commercial).` }
  ],

  cheats: [
    { title: 'Acquisition: channel and scraping checks', html: String.raw`<table class="tbl compact"><thead><tr><th>Channel</th><th>Tool</th></tr></thead><tbody><tr><td>API (JSON/XML)</td><td>requests, httpx</td></tr><tr><td>RSS/Atom</td><td>feedparser</td></tr><tr><td>Scraping</td><td>BeautifulSoup, Playwright</td></tr></tbody></table><ol><li>API/download exists: use it</li><li>robots.txt excludes path: withhold</li><li>Terms forbid: permission</li><li>Personal data: legal basis + minimisation</li></ol><p>Else scrape politely and record the decision.</p>` },
    { title: 'Levels of measurement', html: String.raw`<table class="tbl compact"><thead><tr><th>Level</th><th>Ops</th><th>Centre</th></tr></thead><tbody><tr><td>Nominal</td><td>= ≠</td><td>mode</td></tr><tr><td>Ordinal</td><td>+ order</td><td>median</td></tr><tr><td>Interval</td><td>+ differences</td><td>mean</td></tr><tr><td>Ratio</td><td>+ ratios (true zero)</td><td>mean</td></tr></tbody></table><p>°C and year: interval. Numeric codes: nominal.</p>` },
    { title: 'Quality dimensions (CVACTU)', html: String.raw`<ul><li><b>C</b>ompleteness: values present</li><li><b>V</b>alidity: type/range/codebook</li><li><b>A</b>ccuracy: matches reality</li><li><b>C</b>onsistency: related values agree</li><li><b>T</b>imeliness: recent enough</li><li><b>U</b>niqueness: entity once</li></ul>` },
    { title: 'Tidy data and melt', html: String.raw`<ul><li>variable = column; observation = row; unit = table</li></ul><pre class="code"><code>tidy = (messy.rename_axis("Time").reset_index()
        .melt(id_vars="Time", var_name="Day", value_name="Number"))
# wide -> long; pivot() reverses if pairs are unique</code></pre>` },
    { title: 'CSV vs Parquet', html: String.raw`<table class="tbl compact"><thead><tr><th></th><th>CSV</th><th>Parquet</th></tr></thead><tbody><tr><td>Layout</td><td>row, text</td><td>column, binary</td></tr><tr><td>Size</td><td>377 MB</td><td>59 MB (Zstd)</td></tr><tr><td>pandas load</td><td>2.69 s</td><td>0.03 s</td></tr><tr><td>DuckDB agg</td><td>0.22 s</td><td>0.01 s</td></tr></tbody></table><p>Columnar: skip columns, compress, typed. No transactions in either.</p>` },
    { title: 'pandas selection', html: String.raw`<pre class="code"><code>mask = (df.a == 1) &amp; (df.b &gt; 2)   # parentheses!
df.loc[mask, ["a", "b"]]           # labels; slice end included
df.iloc[1:3, 0:2]                  # positions; end excluded
df.query("a == 1 and b &gt; 2")
df.groupby("g").agg(n=("v", "size"), m=("v", "mean"))</code></pre>` },
    { title: 'merge and join cardinality', html: String.raw`<pre class="code"><code>left.merge(right, on="k", how="left",
           validate="many_to_one", indicator=True)</code></pre><ul><li>rows per key: n_L x n_R</li><li>inner = matches; left/right add unmatched side; outer both</li><li>many_to_one left join keeps left row count</li><li>one-to-many join then sum(left measure) inflates</li></ul>` },
    { title: 'Copy-on-Write (pandas 3)', html: String.raw`<ul><li>Every subset = copy; no write reaches the parent</li><li><code>df.loc[mask, "c"] = v</code> modifies df</li><li><code>df["c"][mask] = v</code> does nothing (ChainedAssignmentError)</li><li>Text columns default to <code>str</code></li></ul>` },
    { title: 'Missingness decision', html: String.raw`<table class="tbl compact"><thead><tr><th>Type</th><th>Depends on</th><th>Treatment</th></tr></thead><tbody><tr><td>MCAR</td><td>nothing</td><td>deletion ok</td></tr><tr><td>MAR</td><td>observed vars</td><td>impute/weight</td></tr><tr><td>MNAR</td><td>missing value</td><td>assumptions, sensitivity</td></tr></tbody></table><p>Mean imputation: mean kept, SD shrinks. Fit imputers on training folds.</p>` },
    { title: 'Outlier rules', html: String.raw`\[ \text{IQR fences: } Q_1-1.5\,IQR,\ Q_3+1.5\,IQR \]\[ |z|=\left|\frac{x-\bar{x}}{s}\right|&gt;3 \]<p>IQR is robust; 3-sigma can be masked by the outlier. Treat: remove (report), log, cap. Examine first.</p>` },
    { title: 'Encoding and scaling', html: String.raw`<ul><li>Nominal: one-hot; ordinal: integer with declared order; binary: ceil(log2 n) columns</li><li>Dates: year, month, weekday, hour, weekend; sin/cos for hour</li></ul>\[ z=\frac{x-\mu}{\sigma}\qquad x'=\frac{x-\min}{\max-\min} \]<p>Fit on train, transform test. Min-max is outlier-sensitive.</p>` },
    { title: 'Law and licences', html: String.raw`<ul><li>Personal data: identified or identifiable person (EMBG, plate, precise trip)</li><li>Pseudonymised = still personal; anonymised = outside GDPR</li><li>Lawful bases: consent, contract, legal obligation, vital interests, public task, legitimate interests</li></ul><table class="tbl compact"><thead><tr><th>Licence</th><th>Attr.</th><th>SA</th><th>Comm.</th></tr></thead><tbody><tr><td>CC0</td><td>no</td><td>no</td><td>yes</td></tr><tr><td>CC BY</td><td>yes</td><td>no</td><td>yes</td></tr><tr><td>ODbL</td><td>yes</td><td>yes</td><td>yes</td></tr><tr><td>CC BY-NC</td><td>yes</td><td>no</td><td>no</td></tr></tbody></table>` }
  ]
};
