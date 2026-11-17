/* Laboratory exercise 1: Volunteer events. Every text field is HTML, written with String.raw. */
window.VNP_DATA = window.VNP_DATA || {};
window.VNP_DATA.lab1 = {
  sections: [
    { id: 's1', title: 'The scenario, the data and what is tested' },
    { id: 's2', title: 'Task 1: collect the events' },
    { id: 's3', title: 'Task 2: add the surveys' },
    { id: 's4', title: 'Task 3: describe the events' },
    { id: 's5', title: 'Task 4: turnout' },
    { id: 's6', title: 'Task 5: difficulty and audience' },
    { id: 's7', title: 'Patterns to remember' }
  ],

  questions: [
    /* ---------- s1 ---------- */
    { id: 'lab1-q01', section: 's1', type: 'match', difficulty: 1,
      q: String.raw`Match each column of the events table to the type it should get.`,
      pairs: [[String.raw`<code>volunteers</code>`, 'Quantitative, discrete (count)'], [String.raw`<code>difficulty</code>`, 'Categorical, ordinal'], [String.raw`<code>area_ha</code>`, 'Quantitative, continuous'], [String.raw`<code>city</code>`, 'Categorical, nominal']],
      explain: String.raw`Counts of people are discrete; Easy &lt; Moderate &lt; Demanding is an ordered label; an area in hectares can take any value in a range; city names have no order.` },

    { id: 'lab1-q02', section: 's1', type: 'mc', difficulty: 1,
      q: String.raw`Which two statements on the home page are tested later in the lab?`,
      options: [String.raw`"58 volunteers on average" and "45 % easy, 35 % moderate, 20 % demanding"`, String.raw`"192 recent events" and "16 pages"`, String.raw`"Weekend events are more popular" and "Skopje has half of the events"`, String.raw`"193 surveys" and "twelve events per page"`],
      answer: 0,
      explain: String.raw`Task 4.1 tests the advertised average turnout (one-sample t-test) and Task 5.2 the stated difficulty mix (goodness of fit). The number of events and pages is only used to validate the scraper.` },

    { id: 'lab1-q03', section: 's1', type: 'tf', difficulty: 2,
      q: String.raw`<code>requests.get(surveys_url)</code> followed by BeautifulSoup is enough to collect the survey rows.`,
      answer: false,
      explain: String.raw`The rows are written into the table by JavaScript half a second after the page opens, so the downloaded markup has no <code>td</code> cell (the count is 0). A browser driven by Playwright runs the script.` },

    { id: 'lab1-q04', section: 's1', type: 'mc', difficulty: 3,
      q: String.raw`You start your own local server for the snapshot. Every area regex now fails with <code>'NoneType' object has no attribute 'groups'</code>, and <code>repr(text)</code> shows <code>'A site of 12 900 mÂ² to work on.'</code>. What is wrong?`,
      options: [String.raw`The server sends <code>.html</code> without <code>charset=utf-8</code>, so <code>requests</code> decodes the page as ISO-8859-1`, String.raw`The regex needs the flag <code>re.IGNORECASE</code>`, String.raw`BeautifulSoup cannot read the sign "²"`, String.raw`The thousands separator is a comma, not a space`],
      answer: 0,
      explain: String.raw`Without a declared charset <code>requests</code> falls back to ISO-8859-1 and the two UTF-8 bytes of "²" become "Â²". The setup cell fixes this with <code>extensions_map</code> adding <code>text/html; charset=utf-8</code>.` },

    { id: 'lab1-q05', section: 's1', type: 'tf', difficulty: 2,
      q: String.raw`<code>volunteers</code> is stored as nullable <code>Int64</code> because a plain <code>int64</code> column cannot hold a missing value and would turn into floats.`,
      answer: true,
      explain: String.raw`A NumPy integer array has no <code>NaN</code>; pandas would convert to <code>float64</code> (60.0 volunteers). <code>Int64</code> keeps whole numbers and a real <code>&lt;NA&gt;</code>.` },

    /* ---------- s2 : Task 1 ---------- */
    { id: 'lab1-q06', section: 's2', type: 'fill', difficulty: 2,
      q: String.raw`The turnout reads "60 volunteers took part", but also "1 volunteer took part". Complete the pattern so that both are matched.`,
      code: String.raw`TURNOUT_REGEX = re.compile(r"(\d+) volunteer____ took part")`,
      answers: ['s?'],
      explain: String.raw`<code>s?</code> makes the plural "s" optional. The same idea gives <code>leaders?</code> for "Led by 1 team leader".` },

    { id: 'lab1-q07', section: 's2', type: 'mc', difficulty: 3,
      q: String.raw`What does this print?`,
      code: String.raw`text = "A site of 12 900 m² to work on."
m = re.search(r"(\d+) (ha|m²)", text)
print(m.groups())`,
      options: ["('900', 'm²')", "('12 900', 'm²')", "('12', 'm²')", 'AttributeError: m is None'],
      answer: 0,
      explain: String.raw`<code>search</code> scans for the first place where digits are directly followed by a space and the unit. "12" is followed by " 900", not by a unit, so the match starts at "900". That is why the lab uses <code>\d[\d .]*</code> and removes the spaces afterwards.` },

    { id: 'lab1-q08', section: 's2', type: 'num', difficulty: 2,
      q: String.raw`Each catalogue page shows twelve events. The toolbar of page 7 reads "192 results, showing x to 84". What is x?`,
      answer: 73, tol: 0.1,
      explain: String.raw`Page 7 holds results \( 6\times12+1 = 73 \) to \( 7\times12 = 84 \).` },

    { id: 'lab1-q09', section: 's2', type: 'order', difficulty: 2,
      q: String.raw`Order the body of the pagination loop.`,
      items: [String.raw`Download the current URL and parse it`, String.raw`Parse every <code>article.event</code> card and add the rows`, String.raw`Look for the <code>a.next</code> link`, String.raw`Join its <code>href</code> to the current URL with <code>urljoin</code> (or set the URL to None)`, String.raw`Count the page and repeat while a URL is left`],
      explain: String.raw`Fetch, parse, look for the next link, build the next URL, count; the loop ends when the last page has no <code>a.next</code>.` },

    { id: 'lab1-q10', section: 's2', type: 'tf', difficulty: 2,
      q: String.raw`When a card has no <code>.turnout</code> element, the right value for <code>volunteers</code> is 0.`,
      answer: false,
      explain: String.raw`An event that does not state a turnout did not have zero volunteers: the number is unknown. The parser returns <code>None</code>, which becomes a missing value, and 3.2 even shows that this absence is related to the organiser.` },

    { id: 'lab1-q11', section: 's2', type: 'open', difficulty: 3,
      q: String.raw`Why does <code>parse_event</code> raise an error for a missing <code>.city</code> but return <code>None</code> for a missing <code>.turnout</code>? Name one way to check that the scraper collected everything.`,
      model: String.raw`The city is a required field: if it is absent, the page changed or the selector is wrong, and a silent gap would hide a bug. The turnout and the leaders are optional fields that events legitimately do not state, so absence is data and becomes a missing value. Check: the last page says "192 results, showing 181 to 192" and "Page 16 of 16"; the table must have 192 rows, 16 pages must have been fetched and <code>event_id</code> must be unique.` },

    /* ---------- s3 : Task 2 ---------- */
    { id: 'lab1-q12', section: 's3', type: 'fill', difficulty: 2,
      q: String.raw`Fill the blank so that the browser waits for the JavaScript-built rows before the HTML is read.`,
      code: String.raw`await tab.goto(surveys_url)
await tab.____("#surveys td")
rendered = await tab.content()`,
      answers: ['wait_for_selector'],
      explain: String.raw`Waiting for an element is reliable; a fixed sleep is either too short or wasteful.` },

    { id: 'lab1-q13', section: 's3', type: 'num', difficulty: 3,
      q: String.raw`<code>events</code> has 192 rows, <code>surveys</code> has 193 rows with one <code>event_id</code> appearing twice. How many rows does <code>events.merge(surveys, on="event_id", how="left")</code> return?`,
      answer: 193, tol: 0.1,
      explain: String.raw`A left join keeps every event and repeats it once for each matching survey, so the duplicated key gives 193 rows. Nothing warns you, which is why the lab uses <code>validate="one_to_one"</code>.` },

    { id: 'lab1-q14', section: 's3', type: 'fill', difficulty: 2,
      q: String.raw`Complete the join so that pandas raises <code>MergeError</code> if any key repeats on either side.`,
      code: String.raw`events.merge(surveys, on="event_id", how="outer", validate="____", indicator=True)`,
      answers: ['one_to_one', '1:1'],
      explain: String.raw`<code>one_to_one</code> (or <code>"1:1"</code>) checks that the key is unique in both tables.` },

    { id: 'lab1-q15', section: 's3', type: 'mc', difficulty: 3,
      q: String.raw`The two rows of event 358837 agree in litter, plastic and butts. Which is the best way to remove the repeat?`,
      options: [String.raw`Show the two rows, see that they are identical, then <code>surveys.drop_duplicates()</code> and join again with <code>validate="one_to_one"</code>`, String.raw`<code>surveys.drop_duplicates(subset="event_id")</code> without looking, because the key must be unique anyway`, String.raw`Drop the event from <code>events</code>`, String.raw`Average the two surveys`],
      answer: 0,
      explain: String.raw`Dropping exact copies is safe, and it is checked by looking. <code>subset="event_id"</code> would also silently discard one of two <em>contradicting</em> surveys; with <code>drop_duplicates()</code> a contradiction survives and the validated join fails, which is the right alarm.` },

    { id: 'lab1-q16', section: 's3', type: 'multi', difficulty: 2,
      q: String.raw`After the outer join with <code>indicator=True</code>, <code>_merge</code> shows both = 192, left_only = 0, right_only = 0. Which conclusions are justified?`,
      options: [String.raw`Every event found a survey`, String.raw`Every survey found an event`, String.raw`<code>df</code> has one row per event`, String.raw`The litter counts are free of errors`],
      answer: [0, 1, 2],
      explain: String.raw`The counts prove that the keys match one to one. They say nothing about whether the counts themselves are plausible.` },

    { id: 'lab1-q17', section: 's3', type: 'mc', difficulty: 1,
      q: String.raw`The surveys page says "193 surveys" and the scraper holds 193 rows, but there are 192 events. What does this tell you before any join?`,
      options: [String.raw`One survey is surplus: either a duplicate of another survey or one of an unknown event`, String.raw`The scraper lost an event`, String.raw`Playwright read the table twice`, String.raw`One event has two surveys by design, so the join may be many-to-one`],
      answer: 0,
      explain: String.raw`The lab states that each event should have exactly one survey, so 193 against 192 signals a repeated or orphan survey that must be found and explained.` },

    /* ---------- s4 : Task 3 ---------- */
    { id: 'lab1-q18', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`<code>difficulty</code> is an ordered categorical with the levels Easy, Moderate, Demanding. There are 66, 88 and 38 events. What does <code>(df["difficulty"] &gt;= "Moderate").sum()</code> print?`,
      answer: 126, tol: 0.1,
      explain: String.raw`Moderate and Demanding events: \( 88 + 38 = 126 \). On an unordered category the comparison would raise an error.` },

    { id: 'lab1-q19', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`33 of the 48 partner events state no turnout. What percentage is that (round to a whole number)?`,
      answer: 69, tol: 0.5, unit: '%',
      explain: String.raw`\( 33/48 = 0.6875 \approx 69\,\% \), against 14 of 144 (10 %) for the platform's own events.` },

    { id: 'lab1-q20', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`3.2 runs 16 chi-squared tests of "value missing" against label columns. Why are the p-values corrected with Benjamini-Hochberg?`,
      options: [String.raw`With 16 tests at 5 % about one false alarm is expected by chance, so uncorrected p-values such as 0.021 and 0.036 are not convincing`, String.raw`Chi-squared p-values are always too small`, String.raw`The correction makes the expected counts at least 5`, String.raw`The correction converts the tests to t-tests`],
      answer: 0,
      explain: String.raw`Many tests inflate the chance of at least one false positive (\( 16\times0.05 = 0.8 \) expected). After the correction only <code>by_partner</code> against the missing turnout is left.` },

    { id: 'lab1-q21', section: 's4', type: 'tf', difficulty: 2,
      q: String.raw`In 3.2 the missing <code>leaders</code> turned out to depend on the organiser, like the missing turnouts.`,
      answer: false,
      explain: String.raw`Leaders are missing for 12 % of platform events and 8 % of partner events (<code>p = 0.60</code>). Only the turnout depends on <code>by_partner</code>.` },

    { id: 'lab1-q22', section: 's4', type: 'fill', difficulty: 2,
      q: String.raw`Complete the conversion so that every area is in hectares (10 000 m² = 1 ha).`,
      code: String.raw`df["area_ha"] = df["area"].____(df["unit"] == "ha", df["area"] / 10_000)`,
      answers: ['where'],
      explain: String.raw`<code>Series.where(cond, other)</code> keeps the value where <code>cond</code> is true (hectares) and uses <code>other</code> elsewhere (square metres divided by 10 000).` },

    { id: 'lab1-q23', section: 's4', type: 'num', difficulty: 1,
      q: String.raw`A site is quoted as 13 200 m². What is its area in hectares?`,
      answer: 1.32, tol: 0.005, unit: 'ha',
      explain: String.raw`\( 13200/10000 = 1.32 \) ha, the median of the m² group after conversion.` },

    { id: 'lab1-q24', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`Turnout: mean 62.5, median 59, skewness 1.36, five events beyond the upper whisker. Which summary describes a typical event?`,
      options: [String.raw`The median (59) with the IQR (30), because the right tail pulls the mean up`, String.raw`The mean (62.5) with the standard deviation, because it uses all values`, String.raw`The mode only`, String.raw`The range (143)`],
      answer: 0,
      explain: String.raw`A positive skewness means a long right tail that drags the mean above the median. The median and IQR are robust to that tail.` },

    { id: 'lab1-q25', section: 's4', type: 'num', difficulty: 3,
      q: String.raw`The turnout has \( Q_1 = 45 \) and \( Q_3 = 75 \). Where is the upper whisker limit \( Q_3 + 1.5\,IQR \)?`,
      answer: 120, tol: 0.5,
      explain: String.raw`\( IQR = 30 \), so the limit is \( 75 + 1.5\times30 = 120 \). The five events above it have 122, 132, 136, 155 and 168 volunteers.` },

    { id: 'lab1-q26', section: 's4', type: 'fill', difficulty: 2,
      q: String.raw`Fill in the method so that the coefficient measures how monotonic (not necessarily linear) the relationship is.`,
      code: String.raw`df["litter"].corr(df["plastic"], method="____")`,
      answers: ['spearman'],
      explain: String.raw`Spearman is the correlation of the ranks. Here it is 0.961, close to Pearson's 0.971, so the relation is close to a straight line.` },

    { id: 'lab1-q27', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`In 3.8, what does <code>spearman.where(np.triu(np.ones(spearman.shape, dtype=bool), k=1))</code> keep?`,
      options: [String.raw`Only the entries strictly above the diagonal, so each pair appears once and the 1s are removed`, String.raw`Only the diagonal`, String.raw`Everything on and above the diagonal`, String.raw`Only the strongest correlation`],
      answer: 0,
      explain: String.raw`The matrix is symmetric with a diagonal of 1. <code>k=1</code> shifts the triangle off the diagonal; the others become <code>NaN</code> and <code>stack()</code> drops them, leaving a list of unique pairs to sort by absolute value.` },

    { id: 'lab1-q28', section: 's4', type: 'match', difficulty: 2,
      q: String.raw`Match each sub-task of Task 3 to the tool that answers it.`,
      pairs: [[String.raw`3.5 turnout by difficulty`, 'groupby with several aggregates and a boxplot per level'], [String.raw`3.6 events by city`, 'value_counts divided by the total, bar chart'], [String.raw`3.7 litter and plastic`, 'scatter plot, Pearson and Spearman, residuals'], [String.raw`3.9 best city and difficulty`, 'groupby on two columns, filter on count, sort by median']],
      explain: String.raw`Each request is one pandas pattern: a grouped summary, a frequency table, a scatter with correlation, a two-key group-by with a minimum count.` },

    { id: 'lab1-q29', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`3.9 asks for combinations with at least three events <em>that state a turnout</em>. Which aggregate implements the filter?`,
      options: [String.raw`<code>count</code> of <code>volunteers</code> within each group`, String.raw`<code>size()</code> of each group`, String.raw`<code>nunique()</code> of <code>city</code>`, String.raw`<code>sum</code> of <code>volunteers</code>`],
      answer: 0,
      explain: String.raw`<code>count</code> ignores missing values, so it counts exactly the events with a stated turnout; <code>size()</code> counts all rows, missing or not.` },

    { id: 'lab1-q30', section: 's4', type: 'open', difficulty: 3,
      q: String.raw`Pearson is 0.971 and Spearman 0.961 for litter against plastic. The residuals of the fitted line show no curve but widen for large litter counts. Write the conclusion for 3.7.`,
      model: String.raw`Litter and plastic rise together almost in step; both coefficients are close to 1 and nearly equal, so the relationship is close to a straight line (about 0.53 pieces of plastic per piece of litter). The residuals show no left-over curve, but their spread grows with the litter count, so the line fits heavily littered plots less tightly in absolute terms.` },

    { id: 'lab1-q31', section: 's4', type: 'multi', difficulty: 2,
      q: String.raw`Which columns must be left out of the Spearman matrix in 3.8?`,
      options: [String.raw`<code>event_id</code> (an identifier)`, String.raw`<code>area</code> (two units mixed)`, String.raw`<code>butts</code> (a count)`, String.raw`<code>leaders</code> (has missing values)`],
      answer: [0, 1],
      explain: String.raw`An identifier has no meaningful correlation and the raw area mixes ha and m². Counts are fine, and <code>corr</code> uses the pairs that are complete, so missing values are not a reason to drop a column.` },

    /* ---------- s5 : Task 4 ---------- */
    { id: 'lab1-q32', section: 's5', type: 'mc', difficulty: 1,
      q: String.raw`The home page says events draw 58 volunteers on average. Which test checks whether the mean turnout differs from 58?`,
      options: [String.raw`One-sample t-test`, String.raw`Welch's two-sample t-test`, String.raw`Chi-squared test of independence`, String.raw`Chi-squared goodness of fit`],
      answer: 0,
      explain: String.raw`One numeric sample against one fixed number \( \mu_0 \): one-sample t. A two-sample test needs two groups; chi-squared tests are for counts of categories.` },

    { id: 'lab1-q33', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`Compute the one-sample t statistic for \( n = 145 \), \( \bar{x} = 62.52 \), \( s = 25.31 \), \( \mu_0 = 58 \). Two decimals.`,
      answer: 2.15, tol: 0.02,
      explain: String.raw`\( SE = 25.31/\sqrt{145} = 2.10 \), \( t = (62.52-58)/2.10 = 2.15 \) with 144 degrees of freedom; the lab prints 2.149.` },

    { id: 'lab1-q34', section: 's5', type: 'mc', difficulty: 2,
      q: String.raw`4.1 gives \( p = 0.033 \) and a 95 % interval of 58.4 to 66.7 for the mean turnout. What is the decision and the reading?`,
      options: [String.raw`Reject \( H_0 \): the mean differs from 58 (it is higher); the interval excludes 58, only just`, String.raw`Fail to reject \( H_0 \): the mean is 58`, String.raw`Reject \( H_0 \): 95 % of events have between 58.4 and 66.7 volunteers`, String.raw`Accept \( H_1 \) with probability 0.967`],
      answer: 0,
      explain: String.raw`\( p < 0.05 \) and 58 lies outside the interval, which always go together. The interval is for the <em>mean</em>, not for single events, and \( 1-p \) is not the probability of \( H_1 \).` },

    { id: 'lab1-q35', section: 's5', type: 'multi', difficulty: 2,
      q: String.raw`Which assumptions does the one-sample t-test of 4.1 rely on?`,
      options: [String.raw`Independent events`, String.raw`The sample mean is approximately normal (here justified by n = 145 and the central limit theorem)`, String.raw`The turnout itself is exactly normal`, String.raw`The population standard deviation is known`],
      answer: [0, 1],
      explain: String.raw`The turnout is right-skewed (skewness 1.36), so exact normality fails, but the mean of 145 values is close to normal. If \( \sigma \) were known a z-test would be used.` },

    { id: 'lab1-q36', section: 's5', type: 'fill', difficulty: 2,
      q: String.raw`Complete the call for Welch's test (unequal variances).`,
      code: String.raw`welch = stats.ttest_ind(weekend, weekday, equal_var=____)`,
      answers: ['False'],
      explain: String.raw`<code>equal_var=False</code> gives Welch's test. The default is <code>True</code> (pooled variance), a frequent trap.` },

    { id: 'lab1-q37', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`Weekend: n = 66, SD = 30.24. Weekday: n = 79, SD = 19.32. What is the standard error of the difference of the two means (two decimals)?`,
      answer: 4.31, tol: 0.02,
      explain: String.raw`\( SE = \sqrt{30.24^2/66 + 19.32^2/79} = \sqrt{13.86 + 4.73} = 4.31 \). With the difference 10.09, \( t = 10.09/4.31 = 2.34 \).` },

    { id: 'lab1-q38', section: 's5', type: 'mc', difficulty: 3,
      q: String.raw`The notebook computes <code>stats.ttest_ind(weekday, weekend, equal_var=False).confidence_interval()</code> instead (arguments swapped). What changes?`,
      options: [String.raw`The statistic and the interval change sign: about \( -18.6 \) to \( -1.5 \), now weekday minus weekend; p stays 0.021`, String.raw`Nothing`, String.raw`The p-value changes to 0.979`, String.raw`The test becomes paired`],
      answer: 0,
      explain: String.raw`A two-sided test is symmetric, so p is unchanged, but the order of the samples defines the sign of the difference. The task asks for weekend minus weekday, so the weekend sample goes first.` },

    { id: 'lab1-q39', section: 's5', type: 'tf', difficulty: 2,
      q: String.raw`Because p = 0.021 for the weekend/weekday test, we may say that the data prove that weekends increase the turnout by 10 volunteers.`,
      answer: false,
      explain: String.raw`The test shows that the means differ (association), not why, and the 95 % interval says the difference could be as small as 1.5 or as large as 18.6. Ten is only the point estimate.` },

    { id: 'lab1-q40', section: 's5', type: 'open', difficulty: 3,
      q: String.raw`Write the full answer to 4.2 as it should appear under the notebook cell (hypotheses, test and why, statistic, decision, interval, conclusion).`,
      model: String.raw`\( H_0 \): the mean turnout is the same at the weekend and on a weekday; \( H_1 \): it differs. Two independent groups with unequal spreads (SD 30.2 and 19.3), so Welch's t-test. 66 weekend events average 68.0 volunteers and 79 weekday events 57.9, a difference of 10.1. \( t = 2.34 \), \( df = 106.6 \), \( p = 0.021 < 0.05 \): reject \( H_0 \). The 95 % confidence interval for weekend minus weekday is 1.5 to 18.6 volunteers. Weekend events draw more volunteers on average, but the interval is wide and its lower end is near zero, so the size of the difference is uncertain.` },

    { id: 'lab1-q41', section: 's5', type: 'mc', difficulty: 3,
      q: String.raw`Which caveat belongs in the conclusion of Task 4?`,
      options: [String.raw`The 47 events without a turnout are mostly partner events (3.2), so the results describe mainly the platform's own events`, String.raw`The turnout is a count, so t-tests are forbidden`, String.raw`The missing turnouts can be replaced by the mean without any effect`, String.raw`Nothing, missing values never matter in a t-test`],
      answer: 0,
      explain: String.raw`Missingness depends on the organiser, so the 145 events are not a random sample of all 192. The tests are still run on them, as the task says, but the interpretation must mention the limitation.` },

    /* ---------- s6 : Task 5 ---------- */
    { id: 'lab1-q42', section: 's6', type: 'num', difficulty: 3,
      q: String.raw`62 of the 192 events are family-friendly and 66 are Easy. What is the expected number of family-friendly Easy events under independence (one decimal)?`,
      answer: 21.3, tol: 0.05,
      explain: String.raw`\( E = 66\times62/192 = 21.3 \). The observed 30 is well above it; for Demanding (38 events) the expectation is 12.3 against 5 observed.` },

    { id: 'lab1-q43', section: 's6', type: 'num', difficulty: 2,
      q: String.raw`How many degrees of freedom does the independence test of audience (2 values) by difficulty (3 levels) have?`,
      answer: 2, tol: 0.01,
      explain: String.raw`\( (3-1)(2-1) = 2 \).` },

    { id: 'lab1-q44', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`Why does this raise a <code>ValueError</code>?`,
      code: String.raw`observed = df["difficulty"].value_counts()   # 192 events in total
stats.chisquare(observed, f_exp=[0.45, 0.35, 0.20])`,
      options: [String.raw`f_exp must be counts that sum to the same total (192), not proportions summing to 1`, String.raw`chisquare needs a DataFrame`, String.raw`The degrees of freedom were not given`, String.raw`Proportions must be given in percent`],
      answer: 0,
      explain: String.raw`The expected counts are the stated shares times n: <code>[86.4, 67.2, 38.4]</code>. (A second bug here: <code>value_counts()</code> sorts by frequency, so the order must be fixed with <code>reindex</code> before comparing.)` },

    { id: 'lab1-q45', section: 's6', type: 'num', difficulty: 3,
      q: String.raw`Observed 66, 88, 38 against expected 86.4, 67.2, 38.4. What is the contribution of the Moderate level to \( \chi^2 \) (two decimals)?`,
      answer: 6.44, tol: 0.02,
      explain: String.raw`\( (88-67.2)^2/67.2 = 432.64/67.2 = 6.44 \). Easy adds 4.82 and Demanding 0.004, total 11.26 with \( df = 2 \), \( p = 0.0036 \).` },

    { id: 'lab1-q46', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`The goodness-of-fit test rejects \( H_0 \) (\( p = 0.0036 \)), yet the bootstrap interval for the demanding share is 14.1 % to 25.5 %, which contains the stated 20 %. Is this a contradiction?`,
      options: [String.raw`No: the test is about all three shares; the mismatch comes from Easy (too few) and Moderate (too many), while Demanding matches`, String.raw`Yes: one of the two results must be wrong`, String.raw`Yes: the bootstrap should have excluded 20 %`, String.raw`No: the interval is for the Easy share`],
      answer: 0,
      explain: String.raw`The cell contributions (4.82, 6.44, 0.004) show that Demanding hardly contributes. A test on the whole distribution and an interval for one share answer different questions.` },

    { id: 'lab1-q47', section: 's6', type: 'fill', difficulty: 2,
      q: String.raw`Complete the call so that the interval is read from the 2.5 % and 97.5 % quantiles of the resampled shares.`,
      code: String.raw`boot = stats.bootstrap((family,), np.mean, n_resamples=9999,
                       method="____", rng=rng)`,
      answers: ['percentile'],
      explain: String.raw`<code>method="percentile"</code> is the percentile bootstrap asked for by the lab. <code>family</code> is a 0/1 vector, so its mean is the share.` },

    { id: 'lab1-q48', section: 's6', type: 'multi', difficulty: 2,
      q: String.raw`Which conditions does the chi-squared test of independence in 5.1 need?`,
      options: [String.raw`A table of counts (not percentages)`, String.raw`Expected count of at least 5 in every cell (smallest here 12.3)`, String.raw`Independent events`, String.raw`Normally distributed variables`],
      answer: [0, 1, 2],
      explain: String.raw`The test compares observed and expected counts; it makes no normality assumption because the variables are categorical.` },

    { id: 'lab1-q49', section: 's6', type: 'tf', difficulty: 2,
      q: String.raw`\( p = 0.0029 \) in 5.1 shows that making an event harder causes fewer families to attend.`,
      answer: false,
      explain: String.raw`It shows an association between difficulty and audience (the share of family-friendly events falls from 45.5 % to 30.7 % to 13.2 %), not a cause.` },

    { id: 'lab1-q50', section: 's6', type: 'open', difficulty: 3,
      q: String.raw`Write the answer to 5.1 (test, hypotheses, check of the assumption, decision, and the three intervals).`,
      model: String.raw`Chi-squared test of independence on the 3 by 2 table of difficulty by audience. \( H_0 \): the audience is independent of the difficulty; \( H_1 \): it depends on it. Smallest expected count 12.3 (at least 5), so the test applies. \( \chi^2 = 11.70 \), \( df = 2 \), \( p = 0.0029 < 0.05 \): reject \( H_0 \); the harder the event, the less often it is family-friendly. 95 % percentile bootstrap intervals for the share of family-friendly events: Easy 45.5 % (33.3 % to 57.6 %), Moderate 30.7 % (21.6 % to 40.9 %), Demanding 13.2 % (2.6 % to 23.7 %). The Easy and Demanding intervals do not overlap.` },

    /* ---------- s7 : patterns ---------- */
    { id: 'lab1-q51', section: 's7', type: 'match', difficulty: 2,
      q: String.raw`Match each situation to the test.`,
      pairs: [[String.raw`mean turnout against the advertised 58`, 'One-sample t-test'], [String.raw`weekend against weekday mean turnout`, 'Welch two-sample t-test'], [String.raw`audience by difficulty`, 'Chi-squared test of independence'], [String.raw`events by difficulty against stated shares`, 'Chi-squared goodness of fit']],
      explain: String.raw`Numeric against a number, numeric in two groups, two categorical variables, one categorical variable against a given distribution.` },

    { id: 'lab1-q52', section: 's7', type: 'order', difficulty: 2,
      q: String.raw`Order the steps of a complete answer to a test question.`,
      items: [String.raw`State \( H_0 \) and \( H_1 \) in words and symbols`, String.raw`Name the test and why it fits`, String.raw`Check the assumptions`, String.raw`Compute the statistic, degrees of freedom and p-value`, String.raw`Decide at \( \alpha = 0.05 \)`, String.raw`Conclude in context with the interval`],
      explain: String.raw`The decision follows the p-value; the conclusion in context (what differs, in which direction, by how much) comes last and carries the interval.` },

    { id: 'lab1-q53', section: 's7', type: 'multi', difficulty: 2,
      q: String.raw`Which of these habits would lose points in this lab?`,
      options: [String.raw`Typing 58 and 45/35/20 into the code instead of parsing the home page`, String.raw`Filling missing turnouts with 0`, String.raw`Using <code>equal_var=False</code> for the weekend/weekday test`, String.raw`Running 16 tests and reporting every p below 0.05 as significant`],
      answer: [0, 1, 3],
      explain: String.raw`Welch's test is the intended choice. The other three hard-code values the snapshot may change, invent data, or ignore multiple testing.` },

    { id: 'lab1-q54', section: 's7', type: 'mc', difficulty: 3,
      q: String.raw`After <code>events.merge(surveys, ...)</code> the table has 193 rows instead of 192 and no error was raised. What happened?`,
      options: [String.raw`A key is duplicated in <code>surveys</code> and the join was not validated`, String.raw`One event was scraped twice`, String.raw`Playwright added a header row`, String.raw`An outer join always adds a row`],
      answer: 0,
      explain: String.raw`A join without <code>validate</code> silently repeats the event row for each matching survey. Declare the join as one to one and inspect <code>duplicated(keep=False)</code>.` }
  ],

  flashcards: [
    { section: 's1', front: String.raw`Why does <code>requests</code> see 0 survey rows?`, back: String.raw`The table is built by JavaScript after the page loads. <code>requests</code> and BeautifulSoup do not run scripts; Playwright (a real browser) does.` },
    { section: 's1', front: String.raw`Type of <code>difficulty</code> and how to keep it`, back: String.raw`Categorical <strong>ordinal</strong>: <code>pd.Categorical(s, categories=["Easy","Moderate","Demanding"], ordered=True)</code>.` },
    { section: 's1', front: String.raw`Why <code>Int64</code> for <code>volunteers</code> and <code>leaders</code>?`, back: String.raw`They are counts with missing values; plain <code>int64</code> has no NaN and would become float.` },
    { section: 's2', front: String.raw`Regex for "A site of 12 900 m² to work on."`, back: String.raw`<code>A site of (\d[\d .]*) (ha|m²) to work on</code>, then <code>float(num.replace(" ", ""))</code>.` },
    { section: 's2', front: String.raw`How do you follow pagination?`, back: String.raw`Loop: fetch, parse cards, <code>soup.select_one("a.next")</code>; <code>urljoin(url, href)</code> or stop when there is none. Check the total (192, 16 pages).` },
    { section: 's2', front: String.raw`Required versus optional field in the parser`, back: String.raw`Required: raise an error when absent. Optional (turnout, leaders): return <code>None</code> = missing value, never 0.` },
    { section: 's3', front: String.raw`Safe join of events and surveys`, back: String.raw`<code>merge(on="event_id", how="outer", validate="one_to_one", indicator=True)</code>; check <code>_merge</code> counts and shape.` },
    { section: 's3', front: String.raw`Surveys: how many, what was done?`, back: String.raw`The page says 193 and holds 193 rows; event 358837 appears twice with identical counts; <code>drop_duplicates()</code> leaves 192.` },
    { section: 's4', front: String.raw`Missingness in this data`, back: String.raw`Turnout missing for 33 of 48 partner events (69 %) vs 14 of 144 platform events (10 %): depends on <code>by_partner</code> (the only one of 16 tests that survives Benjamini-Hochberg). Leaders: no dependence.` },
    { section: 's4', front: String.raw`Why correct 16 chi-squared p-values?`, back: String.raw`Many tests give false alarms (about 0.8 expected at 5 %); Benjamini-Hochberg controls the false discovery rate (<code>multipletests(p, method="fdr_bh")</code>).` },
    { section: 's4', front: String.raw`Area in two units: the fix`, back: String.raw`<code>df["area"].where(df["unit"]=="ha", df["area"]/10_000)</code>; 1 ha = 10 000 m². Never summarise the raw column.` },
    { section: 's4', front: String.raw`Turnout summary and the right centre`, back: String.raw`Mean 62.5, median 59, SD 25.3, IQR 30, skew 1.36, 5 events above 120. Right-skewed: report the <strong>median</strong> with the IQR.` },
    { section: 's4', front: String.raw`Pearson versus Spearman`, back: String.raw`Pearson: closeness to a straight line. Spearman: closeness to a monotonic relation (ranks). Both near 1 and equal: linear. Litter/plastic: 0.971 and 0.961.` },
    { section: 's4', front: String.raw`Strongest pair in 3.8`, back: String.raw`Upper triangle with <code>np.triu(..., k=1)</code>, <code>stack()</code>, sort by absolute value. Litter and plastic, \( \rho = 0.96 \); next litter-butts 0.74, plastic-butts 0.72, turnout-area 0.68.` },
    { section: 's4', front: String.raw`3.9 answer and its weakness`, back: String.raw`Ohrid + Demanding, median 103, but from only 3 events (the minimum). Then Tetovo + Demanding 90.5 (6 events). Filter on <code>count</code> of non-missing turnouts.` },
    { section: 's5', front: String.raw`Hypotheses of 4.1`, back: String.raw`\( H_0: \mu = 58 \), \( H_1: \mu \ne 58 \). \( t = 2.15 \), \( df = 144 \), \( p = 0.033 \); 95 % CI 58.4 to 66.7: reject \( H_0 \).` },
    { section: 's5', front: String.raw`One-sample t statistic`, back: String.raw`\( t = \dfrac{\bar{x}-\mu_0}{s/\sqrt{n}} \), \( df = n-1 \); CI \( \bar{x} \pm t_{0.975,df}\, s/\sqrt{n} \).` },
    { section: 's5', front: String.raw`Why Welch for weekend versus weekday?`, back: String.raw`Two independent groups with unequal SDs (30.2 and 19.3): <code>equal_var=False</code>. \( t = 2.34 \), \( df = 106.6 \), \( p = 0.021 \), CI of weekend minus weekday 1.5 to 18.6.` },
    { section: 's5', front: String.raw`The trap of <code>ttest_ind</code>`, back: String.raw`The default is <code>equal_var=True</code> (pooled). The first sample defines the sign of the difference and of the interval.` },
    { section: 's6', front: String.raw`Expected count and df for independence`, back: String.raw`\( E_{ij} = \text{row}_i\cdot\text{col}_j/n \); \( df=(r-1)(c-1) \); every \( E \ge 5 \). 5.1: \( \chi^2 = 11.70 \), \( df=2 \), \( p=0.0029 \), min E 12.3.` },
    { section: 's6', front: String.raw`Goodness of fit setup`, back: String.raw`<code>f_exp</code> = stated shares × n as counts, same order as observed (use <code>reindex</code>); \( df=k-1 \). 5.2: observed 66/88/38, expected 86.4/67.2/38.4, \( \chi^2 = 11.26 \), \( p=0.0036 \).` },
    { section: 's6', front: String.raw`Percentile bootstrap of a share`, back: String.raw`Resample the 0/1 vector with replacement 9999 times, take the mean each time, read the 2.5 % and 97.5 % quantiles. Family-friendly: Easy 33.3-57.6 %, Moderate 21.6-40.9 %, Demanding 2.6-23.7 %.` },
    { section: 's7', front: String.raw`Anatomy of a full test answer`, back: String.raw`Hypotheses, test and why, assumptions, statistic + df + p, decision at 0.05, conclusion in context with the interval and its direction.` }
  ],

  glossary: [
    { term: 'Pagination', section: 's2', def: String.raw`A listing split over several pages, each linking to the next (<code>a.next</code>); a scraper follows the link until none is left.` },
    { term: 'CSS selector', section: 's2', def: String.raw`A pattern such as <code>article.event .city</code> that <code>select</code> and <code>select_one</code> use to find elements in parsed HTML.` },
    { term: 'Regular expression capture group', section: 's2', def: String.raw`A parenthesised part of a pattern, e.g. <code>(\d+)</code>; <code>match.groups()</code> returns what it matched.` },
    { term: 'Optional field', section: 's2', def: String.raw`A field an event may not state; its absence becomes a missing value, not an error and not 0.` },
    { term: 'Dynamic page', section: 's3', def: String.raw`A page whose content is created by JavaScript after loading; needs a browser (Playwright) rather than <code>requests</code>.` },
    { term: 'Playwright', section: 's3', def: String.raw`A library that drives a real browser; <code>wait_for_selector</code> waits for rendered content, <code>content()</code> returns the final HTML.` },
    { term: 'One-to-one join', section: 's3', def: String.raw`A join in which the key is unique on both sides; <code>validate="one_to_one"</code> raises <code>MergeError</code> otherwise.` },
    { term: 'Outer join with indicator', section: 's3', def: String.raw`<code>how="outer", indicator=True</code> keeps all rows of both tables and adds <code>_merge</code> (both, left_only, right_only) to check the match.` },
    { term: 'Nominal / ordinal', section: 's4', def: String.raw`Categorical variable without / with a natural order of its labels (city versus difficulty).` },
    { term: 'Discrete / continuous', section: 's4', def: String.raw`Quantitative variable taking only counted values (volunteers) / any value in a range (area).` },
    { term: 'Missing at random (MAR)', section: 's4', def: String.raw`Missingness that depends on an observed column (the turnout depends on <code>by_partner</code>), as opposed to MCAR (depends on nothing).` },
    { term: 'Benjamini-Hochberg', section: 's4', def: String.raw`A correction of p-values for many tests that controls the false discovery rate; <code>method="fdr_bh"</code> in <code>multipletests</code>.` },
    { term: 'Skewness', section: 's4', def: String.raw`A measure of asymmetry; positive means a long right tail (turnout: 1.36), which pulls the mean above the median.` },
    { term: 'Spearman correlation', section: 's4', def: String.raw`The Pearson correlation of the ranks; measures monotonic association and is robust to outliers.` },
    { term: 'Welch test', section: 's5', def: String.raw`A two-sample t-test that does not assume equal variances; fractional degrees of freedom (Welch-Satterthwaite).` },
    { term: 'Confidence interval', section: 's5', def: String.raw`A range computed so that 95 % of such intervals, over repeated samples, contain the true parameter.` },
    { term: 'Expected count', section: 's6', def: String.raw`The count a cell would have under \( H_0 \): row total × column total / n for independence, n × stated share for goodness of fit. Should be at least 5.` },
    { term: 'Percentile bootstrap', section: 's6', def: String.raw`Resample the data with replacement many times, compute the statistic each time, and take the 2.5 % and 97.5 % quantiles as a 95 % interval.` },
    { term: 'Goodness of fit', section: 's6', def: String.raw`A chi-squared test comparing observed category counts with counts predicted by a stated distribution; \( df = k-1 \).` }
  ],

  cheats: [
    { title: 'Scrape one site', html: String.raw`
      <pre class="code"><code>soup = BeautifulSoup(r.text, "lxml")
cards = soup.select("article.event")
nxt = soup.select_one("a.next")
url = urljoin(url, nxt["href"]) if nxt else None
re.compile(r"(\d+) volunteers? took part")</code></pre>
      <ul><li>Required field: raise. Optional: <code>None</code>.</li><li>Validate: 192 rows, 16 pages, unique id.</li></ul>` },
    { title: 'Dynamic page and join', html: String.raw`
      <pre class="code"><code>await tab.goto(url)
await tab.wait_for_selector("#surveys td")
html = await tab.content()
a.merge(b, on="event_id", how="outer",
        validate="one_to_one", indicator=True)</code></pre>
      <ul><li>193 surveys, 1 exact duplicate (358837) &rarr; 192.</li></ul>` },
    { title: 'Types and units', html: String.raw`
      <pre class="code"><code>pd.Categorical(s, categories=[...], ordered=True)
df[["volunteers","leaders"]].astype("Int64")
df["area_ha"] = df["area"].where(df["unit"]=="ha",
                                 df["area"]/10_000)</code></pre>` },
    { title: 'Describe a variable', html: String.raw`
      <ul><li>Centre: mean, median, mode. Spread: SD, IQR, range. Shape: skew, histogram, fence \( Q_3+1.5\,IQR \).</li>
      <li>Skewed: median + IQR. Turnout: 62.5 / 59 / 25.3 / 30 / 1.36.</li>
      <li>Correlation: Pearson = straight line, Spearman = monotonic.</li></ul>` },
    { title: 'Which test', html: String.raw`
      <table class="tbl compact"><thead><tr><th>Situation</th><th>Call</th></tr></thead><tbody>
      <tr><td>mean vs value</td><td><code>ttest_1samp</code></td></tr>
      <tr><td>two group means</td><td><code>ttest_ind(a, b, equal_var=False)</code></td></tr>
      <tr><td>two categorical</td><td><code>chi2_contingency(crosstab)</code></td></tr>
      <tr><td>one categorical vs shares</td><td><code>chisquare(obs, f_exp=counts)</code></td></tr></tbody></table>` },
    { title: 'Results of Tasks 4 and 5', html: String.raw`
      <ul><li>4.1: \( t=2.15 \), \( df=144 \), \( p=0.033 \), CI 58.4 to 66.7 (vs 58).</li>
      <li>4.2: Welch \( t=2.34 \), \( df=106.6 \), \( p=0.021 \), CI 1.5 to 18.6.</li>
      <li>5.1: \( \chi^2=11.70 \), \( df=2 \), \( p=0.0029 \).</li>
      <li>5.2: \( \chi^2=11.26 \), \( df=2 \), \( p=0.0036 \); demanding 14.1 to 25.5 %.</li></ul>` },
    { title: 'Full answer to a test question', html: String.raw`
      <ol><li>\( H_0 \), \( H_1 \) in words and symbols</li><li>test and why</li><li>assumptions (expected &ge; 5, CLT)</li><li>statistic, df, p</li><li>decision at \( \alpha=0.05 \)</li><li>conclusion in context + interval + direction</li></ol>` }
  ]
};
