window.VNP_DATA = window.VNP_DATA || {};
window.VNP_DATA.a1 = {
  sections: [
    { id: 's1', title: 'Requests and responses' },
    { id: 's2', title: 'Selectors and records' },
    { id: 's3', title: 'Pagination' },
    { id: 's4', title: 'JavaScript pages and APIs' },
    { id: 's5', title: 'Joining sources' },
    { id: 's6', title: 'First look: Anscombe, types and missingness' },
    { id: 's7', title: 'Centre, spread and distributions' },
    { id: 's8', title: 'Categories, relationships and grouping' },
    { id: 's9', title: 'Summary and exam checklist' }
  ],

  questions: [
    { id: 'a1-q01', section: 's1', type: 'mc', difficulty: 1,
      q: String.raw`The scraper requests <code>listings/page-99.html</code>, which does not exist. Which status code does the server return?`,
      options: ['200', '301', '404', '500'], answer: 2,
      explain: String.raw`404 means the resource does not exist (a 4xx code: the request was at fault). 200 is success, 301 a move, 500 a server failure.` },

    { id: 'a1-q02', section: 's1', type: 'tf', difficulty: 1,
      q: String.raw`<code>requests.get(url)</code> raises an exception by itself when the server answers 404.`,
      answer: false,
      explain: String.raw`A 404 still returns a <code>Response</code> object (<code>ok</code> is <code>False</code>). Only <code>raise_for_status()</code> turns a 4xx or 5xx code into an exception.` },

    { id: 'a1-q03', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`Why does the notebook pass <code>timeout=10</code> to every <code>requests.get</code>?`,
      options: [String.raw`So the client does not wait forever for a server that never answers: an error is raised instead`, String.raw`So the download of a big page is cut after 10 seconds in total`, String.raw`So the server is not overloaded, because it adds a pause between requests`, String.raw`So the response is cached for 10 seconds`],
      answer: 0,
      explain: String.raw`A request without a timeout can wait forever. The timeout bounds the wait for connecting and for data (it is not a total-download limit) and is not a politeness delay; politeness needs <code>time.sleep</code> between requests.` },

    { id: 'a1-q04', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`For the first listings page <code>len(response.content)</code> is 17291 but <code>len(response.text)</code> is 17137. Why do they differ?`,
      options: [String.raw`<code>content</code> counts bytes, <code>text</code> counts decoded characters, and Cyrillic letters and the m² sign take more than one byte in UTF-8`, String.raw`<code>text</code> removes the HTML tags`, String.raw`<code>content</code> includes the response headers`, String.raw`<code>text</code> strips the whitespace`],
      answer: 0,
      explain: String.raw`<code>content</code> is the raw bytes, <code>text</code> the decoded string. UTF-8 encodes non-ASCII characters in 2 or more bytes, so there are more bytes than characters. Neither removes tags, headers or whitespace.` },

    { id: 'a1-q05', section: 's1', type: 'multi', difficulty: 2,
      q: String.raw`Select all status codes that say the <em>client's request</em> was at fault (4xx).`,
      options: ['404', '429', '500', '302'], answer: [0, 1],
      explain: String.raw`404 (not found) and 429 (too many requests) are 4xx codes. 500 means the server failed, 302 is a redirect.` },

    { id: 'a1-q06', section: 's1', type: 'fill', difficulty: 2,
      q: String.raw`Complete the call that turns an error code into an exception, so the code after it only sees successful responses.`,
      code: String.raw`response = requests.get(url, timeout=10)
response.____()
soup = BeautifulSoup(response.text, "lxml")`,
      answers: ['raise_for_status'],
      explain: String.raw`<code>raise_for_status()</code> raises <code>requests.HTTPError</code> for any 4xx or 5xx status and does nothing on success.` },

    { id: 'a1-q07', section: 's1', type: 'match', difficulty: 1,
      q: String.raw`Match each status code to its meaning.`,
      pairs: [['200', 'Success; the body is the resource'], ['301 / 302', 'The resource moved; requests follows it'], ['429', 'Too many requests; slow down'], ['500', 'The server failed; a retry may succeed']],
      explain: String.raw`These are the codes of slide 9. 429 is the one that asks you to wait; it is the sign that you are scraping too fast.` },

    { id: 'a1-q08', section: 's1', type: 'open', difficulty: 3,
      q: String.raw`You are asked to scrape a real listings website. Name four things you do to behave politely and robustly, beyond writing the parser.`,
      model: String.raw`Read <code>/robots.txt</code> and the terms of use before scraping; send an honest <code>User-Agent</code>; pause between requests (rate limiting on the client) and back off on a 429; set a <code>timeout</code> and call <code>raise_for_status()</code> so failures are loud; do not fetch the same page twice (store what you downloaded); prefer an official API if there is one.` },

    { id: 'a1-q09', section: 's2', type: 'mc', difficulty: 3,
      q: String.raw`What does this cell print?`,
      code: String.raw`html = '<ul id="r"><li class="a">x</li><li class="a b">y</li><li>z</li></ul><p class="a">w</p>'
soup = BeautifulSoup(html, "lxml")
print(len(soup.select(".a")), len(soup.select("li.a")), soup.select_one("p.b"))`,
      options: ['3 2 None', '3 2 []', '2 2 None', '4 3 None'], answer: 0,
      explain: String.raw`<code>.a</code> matches two <code>li</code> and the <code>p</code>: 3. <code>li.a</code> matches only the two <code>li</code>. No element has class <code>b</code> on a <code>p</code>, so <code>select_one</code> returns <code>None</code> (not an empty list: that is what <code>select</code> returns).` },

    { id: 'a1-q10', section: 's2', type: 'mc', difficulty: 3,
      q: String.raw`What does this print?`,
      code: String.raw`html = '<p class="price"><span>Price:</span> 55 500 EUR</p>'
p = BeautifulSoup(html, "lxml").select_one(".price")
print(repr(p.get_text(strip=True)))`,
      options: ["'Price:55 500 EUR'", "'Price: 55 500 EUR'", "'55 500 EUR'", "'Price:'"], answer: 0,
      explain: String.raw`<code>strip=True</code> strips every text piece and joins them with no separator, so the space between <code>Price:</code> and <code>55 500 EUR</code> disappears. Without <code>strip=True</code> it would be <code>'Price: 55 500 EUR'</code>. The span's text is not dropped.` },

    { id: 'a1-q11', section: 's2', type: 'fill', difficulty: 2,
      q: String.raw`Complete the check for a feature that may be absent.`,
      code: String.raw`first.select_one(".balcony") is ____`,
      answers: ['None'],
      explain: String.raw`No listing has a balcony, so <code>select_one</code> returns <code>None</code> and the expression is <code>True</code>.` },

    { id: 'a1-q12', section: 's2', type: 'mc', difficulty: 2,
      q: String.raw`The element has no <code>data-agency</code> attribute. What does <code>card["data-agency"]</code> do, and what does <code>card.get("data-agency")</code> do?`,
      options: [String.raw`The first raises <code>KeyError</code>, the second returns <code>None</code>`, String.raw`Both return <code>None</code>`, String.raw`Both raise <code>KeyError</code>`, String.raw`The first returns <code>None</code>, the second raises <code>KeyError</code>`],
      answer: 0,
      explain: String.raw`Indexing an element behaves like a dict lookup (<code>KeyError</code> when absent); <code>.get</code> returns <code>None</code>.` },

    { id: 'a1-q13', section: 's2', type: 'mc', difficulty: 2,
      q: String.raw`Why does the parser call <code>amount.replace(" ", "")</code> before <code>int(...)</code>?`,
      options: [String.raw`The price uses a space as thousands separator and <code>int("72 000")</code> raises <code>ValueError</code>`, String.raw`To convert EUR to MKD`, String.raw`Because <code>int</code> only accepts strings without letters`, String.raw`To make the regular expression match`],
      answer: 0,
      explain: String.raw`<code>int("72 000")</code> fails because of the space; after removing it, <code>int("72000")</code> is 72000. The currency is captured separately by the regex.` },

    { id: 'a1-q14', section: 's2', type: 'fill', difficulty: 3,
      q: String.raw`Complete the call that returns the captured pieces of the regex match, in order.`,
      code: String.raw`PRICE_REGEX = re.compile(r"(\d[\d ]*) (EUR|MKD)")
amount, currency = PRICE_REGEX.search("Price:2 990 000 MKD").____()
int(amount.replace(" ", ""))   # 2990000`,
      answers: ['groups'],
      explain: String.raw`<code>groups()</code> returns the tuple of captures: <code>('2 990 000', 'MKD')</code>.` },

    { id: 'a1-q15', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`When does the next-link loop of the notebook stop?`,
      options: [String.raw`When <code>select_one("a.next")</code> returns <code>None</code>, so there is no further link`, String.raw`After exactly 15 requests, a constant in the code`, String.raw`When a page returns status 404`, String.raw`When a page has fewer than 12 listings`],
      answer: 0,
      explain: String.raw`The last page (15) has a disabled <code>span</code> instead of <code>a.next</code>, so <code>link</code> is <code>None</code> and <code>url</code> becomes <code>None</code>. The number of pages is not hard-coded.` },

    { id: 'a1-q16', section: 's3', type: 'mc', difficulty: 3,
      q: String.raw`Find the bug. The scraper should return 180 rows but returns 12. Which line is wrong?`,
      code: String.raw`url = urljoin(BASE, "listings/page-1.html")
while url:
    records = []                                   # line A
    page = requests.get(url, timeout=10)           # line B
    soup = BeautifulSoup(page.text, "lxml")
    records += [parse_listing(c) for c in soup.select("article.listing")]
    link = soup.select_one("a.next")               # line C
    url = urljoin(url, link["href"]) if link else None   # line D
listings = pd.DataFrame(records)`,
      options: ['Line A: records is reset in every iteration, so only the last page is kept', 'Line B: requests.get needs a header', 'Line C: select_one should be select', 'Line D: urljoin must use BASE'],
      answer: 0,
      explain: String.raw`Resetting the list in the loop discards the earlier pages; only page 15's 12 records survive. The list must be created once before the loop. Lines B, C and D are fine (D resolves the relative link against the current page).` },

    { id: 'a1-q17', section: 's3', type: 'num', difficulty: 2,
      q: String.raw`The JSON endpoint has 181 records and returns 50 per page. How many requests does the notebook's loop send?`,
      answer: 4, tol: 0.01,
      explain: String.raw`Pages hold 50, 50, 50 and 31 records. After page 4 the client holds 181 which is at least the total, so it stops: 4 requests.` },

    { id: 'a1-q18', section: 's3', type: 'order', difficulty: 2,
      q: String.raw`Order the steps of one iteration of the notebook's next-link loop.`,
      items: [String.raw`Request the current URL`, String.raw`Check the status with <code>raise_for_status()</code>`, String.raw`Parse the markup with Beautiful Soup`, String.raw`Append one record per <code>article.listing</code>`, String.raw`Find the next link and resolve it with <code>urljoin</code>`],
      explain: String.raw`Fetch, check, parse, collect, then move on. The DataFrame is built once, after the loop.` },

    { id: 'a1-q19', section: 's3', type: 'mc', difficulty: 3,
      q: String.raw`An API reports <code>total = 200</code> but holds only 150 records. The loop stops only when <code>len(collected) &gt;= total</code>. What happens, and what is the fix?`,
      options: [String.raw`It never ends, because the total is never reached; also stop on an empty page`, String.raw`It stops after 3 requests with 150 records`, String.raw`It raises <code>HTTPError</code> on page 4`, String.raw`It returns 200 records with the last 50 as NaN`],
      answer: 0,
      explain: String.raw`After 150 records every further page is empty, but the condition stays false forever. The notebook adds <code>or not body["results"]</code> so an empty page ends the loop.` },

    { id: 'a1-q20', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`<code>len(static.select("#index tr"))</code> is 0 for the market index page that clearly shows a table in the browser. Why?`,
      options: [String.raw`The table is built by a script after load; <code>requests</code> downloads the markup and runs no script`, String.raw`The selector <code>#index</code> is invalid`, String.raw`The server blocks <code>requests</code> with 403`, String.raw`Beautiful Soup cannot parse tables`],
      answer: 0,
      explain: String.raw`The downloaded HTML holds only an empty <code>&lt;table id="index"&gt;</code> and the script. A browser runs the script; <code>requests</code> does not. The status was 200 and the selector is fine.` },

    { id: 'a1-q21', section: 's4', type: 'tf', difficulty: 2,
      q: String.raw`Inside a notebook you should use <code>sync_playwright</code>, because notebooks run code line by line.`,
      answer: false,
      explain: String.raw`A notebook already runs an event loop, so it uses the asynchronous interface (<code>async_playwright</code> with <code>await</code>). <code>sync_playwright</code> is for plain scripts.` },

    { id: 'a1-q22', section: 's4', type: 'fill', difficulty: 2,
      q: String.raw`Complete the most reliable wait: block until a data cell exists, then read the markup.`,
      code: String.raw`await tab.goto(urljoin(BASE, "market-index.html"))
await tab.____("#index td")
rendered = await tab.content()`,
      answers: ['wait_for_selector'],
      explain: String.raw`<code>wait_for_selector</code> waits for exactly the element the code needs. Without a wait, <code>content()</code> may run before the script's 500 ms timer fills the table.` },

    { id: 'a1-q23', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`Why does the notebook select <code>#index tr:has(td)</code> instead of <code>#index tr</code>?`,
      options: [String.raw`The first row holds <code>th</code> header cells; <code>:has(td)</code> keeps only rows with data cells`, String.raw`<code>tr</code> alone is an invalid selector`, String.raw`<code>:has(td)</code> waits for the script`, String.raw`It selects the last row only`],
      answer: 0,
      explain: String.raw`The rendered table has 9 rows: one header row and 8 data rows. The header row has no <code>.municipality</code> element and would break the parsing.` },

    { id: 'a1-q24', section: 's5', type: 'mc', difficulty: 2,
      q: String.raw`Why did <code>listings.merge(stats, on="listing_id", validate="one_to_one")</code> raise a <code>MergeError</code>?`,
      options: [String.raw`The key 3673 appears twice in <code>stats</code>: the endpoint served the same record on both sides of a page boundary`, String.raw`<code>listing_id</code> is missing from <code>listings</code>`, String.raw`The two frames have different numbers of columns`, String.raw`<code>how</code> was not given`],
      answer: 0,
      explain: String.raw`The two identical rows sit at positions 149 and 150 (last of page 3, first of page 4). That is also why the endpoint holds 181 records for 180 listings.` },

    { id: 'a1-q25', section: 's5', type: 'tf', difficulty: 2,
      q: String.raw`<code>stats.drop_duplicates()</code> removes rows that share <code>listing_id</code> even if their other columns differ.`,
      answer: false,
      explain: String.raw`It removes only rows that agree in <em>every</em> column. A repeated key with disagreeing rows survives, and the one-to-one join still fails, which is the right outcome for contradictory records.` },

    { id: 'a1-q26', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`Left frame keys: 1, 2, 3, 4. Right frame keys: 2, 3, 3, 5. How many rows does <code>left.merge(right, on="k", how="left")</code> return (no validation)?`,
      answer: 5, tol: 0.01,
      explain: String.raw`Key 1: no match (1 row, NaN). Key 2: 1 match. Key 3: 2 matches (2 rows). Key 4: no match (1 row). Total 1 + 1 + 2 + 1 = 5.` },

    { id: 'a1-q27', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`Same frames (left keys 1, 2, 3, 4; right keys 2, 3, 3, 5). How many rows does <code>how="outer"</code> return?`,
      answer: 6, tol: 0.01,
      explain: String.raw`The five rows of the left join plus the right-only key 5: 6 rows. With <code>indicator=True</code> the <code>_merge</code> counts would be both 3, left_only 2, right_only 1. (<code>inner</code> would give 3.)` },

    { id: 'a1-q28', section: 's5', type: 'fill', difficulty: 2,
      q: String.raw`Declare that each listing must have exactly one statistics record, so the join fails if either side repeats a key.`,
      code: String.raw`listings.merge(stats, on="listing_id", how="left", ____="one_to_one")`,
      answers: ['validate'],
      explain: String.raw`<code>validate="one_to_one"</code> raises <code>MergeError</code> when either side repeats a key. <code>many_to_one</code> allows repeats only on the left.` },

    { id: 'a1-q29', section: 's6', type: 'mc', difficulty: 1,
      q: String.raw`What does Anscombe's quartet show?`,
      options: [String.raw`Four datasets with the same means, standard deviations and correlation can look completely different, so data must also be drawn`, String.raw`Correlation implies causation`, String.raw`The median is always better than the mean`, String.raw`Four samples have identical points`],
      answer: 0,
      explain: String.raw`All four have mean x 9.0, mean y 7.5, std 3.32 and 2.03 and r = 0.82, yet they are a line, a curve, a line with an outlier and a vertical stack with one far point.` },

    { id: 'a1-q30', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`Which variable type is <code>condition</code> (needs renovation, good, renovated, new build)?`,
      options: ['Categorical, ordinal', 'Categorical, nominal', 'Quantitative, discrete', 'Quantitative, continuous'], answer: 0,
      explain: String.raw`The labels have an order but no meaningful distance between them: ordinal. Nominal labels (municipality) have no order.` },

    { id: 'a1-q31', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`What does this print?`,
      code: String.raw`c = pd.Categorical(["good", "new", None, "bad"],
                   categories=["bad", "good", "new"], ordered=True)
s = pd.Series(c)
print((s >= "good").sum(), s.min(), s.isna().sum())`,
      options: ['2 bad 1', '3 bad 1', '2 good 0', '3 bad 0'], answer: 0,
      explain: String.raw`Order is bad &lt; good &lt; new. "good" and "new" satisfy <code>&gt;= "good"</code>: 2; the missing value compares as false. The minimum is <code>bad</code>, and one value is missing.` },

    { id: 'a1-q32', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`Why is <code>elevator</code> converted with <code>astype("boolean")</code> rather than kept as a plain Boolean?`,
      options: [String.raw`A nullable boolean can store a missing value next to True and False`, String.raw`It makes the column numeric`, String.raw`It saves memory like a category`, String.raw`pandas has no other Boolean type`],
      answer: 0,
      explain: String.raw`A plain Boolean column cannot hold a missing value (with <code>None</code> it would become <code>object</code>). The nullable <code>boolean</code> keeps <code>&lt;NA&gt;</code> for the 21 listings without an elevator entry.` },

    { id: 'a1-q33', section: 's6', type: 'fill', difficulty: 2,
      q: String.raw`Complete the code that counts the missing values of every column and keeps only columns that have any.`,
      code: String.raw`df.isna().____()[lambda counts: counts > 0]`,
      answers: ['sum'],
      explain: String.raw`<code>isna()</code> gives True where missing; <code>sum()</code> counts the Trues per column. The notebook gets condition 25, elevator 21, agency 64.` },

    { id: 'a1-q34', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`<code>pd.crosstab(df["seller"], df["agency"].isna())</code> shows 116 agency listings with a known agency, 64 private listings with a missing agency, and 0 in the other two cells. How do you interpret the 64 gaps?`,
      options: [String.raw`A structural gap: the field does not apply to a private seller, so it is not something to fill in`, String.raw`Random gaps from a scraping error`, String.raw`Gaps caused by the building's age`, String.raw`Gaps that prove private sellers hide the agency`],
      answer: 0,
      explain: String.raw`Missing exactly when the seller is private: the value is "not applicable". It is not random, and treating it like random missingness would be wrong.` },

    { id: 'a1-q35', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`<code>df["elevator"].isna().groupby(old_and_low).mean()</code> prints 0.02 for False and 0.49 for True (old_and_low = built before 1980 with four floors or fewer). What can you conclude?`,
      options: [String.raw`The gaps depend on the building: about half of old low buildings lack an elevator value; the reason cannot be confirmed from the data alone`, String.raw`Old buildings have no elevator`, String.raw`49 listings are missing`, String.raw`The gaps are random and can be dropped`],
      answer: 0,
      explain: String.raw`The mean of a Boolean is the share of Trues: 49% of such listings have a missing elevator against 2% of the others. A gap that depends on another column is not random; a plausible story is a seller leaving the field blank for buildings without a lift, but the data cannot prove it.` },

    { id: 'a1-q36', section: 's6', type: 'open', difficulty: 3,
      q: String.raw`Describe how the notebook examines the missing values of <code>agency</code>, <code>elevator</code> and <code>condition</code>, and what it finds. Why does the pattern matter?`,
      model: String.raw`It first counts the gaps with <code>isna().sum()</code> (condition 25, elevator 21, agency 64), then draws a missing-value map with the listings sorted by year built, then crosses each column with a candidate cause. <code>agency</code> is missing for every private seller and no agency (structural: not applicable). <code>elevator</code> is missing for about half (49%) of the listings built before 1980 with four floors or fewer and 2% of the others. <code>condition</code> is missing for 31% of private listings against 4% of agency listings. A gap that depends on another column is not random, so dropping or filling it naively can bias results; the right treatment (Exercise 3) depends on the kind of gap.` },

    { id: 'a1-q37', section: 's7', type: 'num', difficulty: 2,
      q: String.raw`Five values: 2, 4, 6, 8, 100. What is their mean?`,
      answer: 24, tol: 0.01,
      explain: String.raw`(2 + 4 + 6 + 8 + 100) / 5 = 120 / 5 = 24. The median is 6: the outlier moves the mean, not the median.` },

    { id: 'a1-q38', section: 's7', type: 'mc', difficulty: 3,
      q: String.raw`What does this print?`,
      code: String.raw`import numpy as np
x = np.array([2, 4, 6, 8])
print(round(x.std(), 2), round(x.std(ddof=1), 2), round(pd.Series(x).std(), 2))`,
      options: ['2.24 2.58 2.58', '2.58 2.24 2.24', '2.24 2.24 2.24', '2.58 2.58 2.58'], answer: 0,
      explain: String.raw`NumPy divides by n by default: sqrt(20/4) = 2.24. With <code>ddof=1</code> it divides by n-1: sqrt(20/3) = 2.58. pandas <code>Series.std()</code> uses <code>ddof=1</code> by default: 2.58.` },

    { id: 'a1-q39', section: 's7', type: 'mc', difficulty: 2,
      q: String.raw`<code>views</code> has mean 845.6, median 439.5, standard deviation 1025.7 and skewness 2.41. Which summary describes a typical listing best?`,
      options: [String.raw`Median and IQR, because the column has a long right tail`, String.raw`Mean and standard deviation`, String.raw`The range`, String.raw`The mode`],
      answer: 0,
      explain: String.raw`Mean far above median, std above the mean and skewness above 1 mean a few listings with very many views pull mean and std up. Median and IQR (843.2) are barely moved by them. The range is decided by one extreme value.` },

    { id: 'a1-q40', section: 's7', type: 'num', difficulty: 3,
      q: String.raw`For <code>views</code> the quartiles are Q1 = 214.0 and Q3 = 1057.25. What is the upper fence of the box plot, Q3 + 1.5 IQR (one decimal)?`,
      answer: 2322.1, tol: 0.2,
      explain: String.raw`IQR = 1057.25 - 214.0 = 843.25; 1.5 x 843.25 = 1264.9; fence = 1057.25 + 1264.9 = 2322.1. Values above it (18 listings) are drawn as separate points.` },

    { id: 'a1-q41', section: 's7', type: 'mc', difficulty: 2,
      q: String.raw`Why is the pooled <code>price</code> column strongly skewed (1.96) while the EUR prices alone have skewness 0.67?`,
      options: [String.raw`The MKD prices, about 60 times larger numbers, form a second cluster far to the right: much of the skew comes from mixing units`, String.raw`MKD prices are always skewed`, String.raw`The median pools incorrectly`, String.raw`Because the EUR prices have outliers`],
      answer: 0,
      explain: String.raw`Within each currency the skew is smaller (0.67 and 1.20). The pooled median (126000) is a number in no currency. Convert to EUR first.` },

    { id: 'a1-q42', section: 's7', type: 'mc', difficulty: 3,
      q: String.raw`What does this print?`,
      code: String.raw`s = pd.Series([1, 3, 2, 4, 9])
print(s.where(s < 5, 0).tolist())`,
      options: ['[1, 3, 2, 4, 0]', '[0, 0, 0, 0, 9]', '[1, 3, 2, 4, 9]', '[0, 0, 0, 0, 0]'], answer: 0,
      explain: String.raw`<code>where(cond, other)</code> keeps the value where the condition is True and replaces it with <code>other</code> where it is False. Only 9 is not below 5.` },

    { id: 'a1-q43', section: 's7', type: 'fill', difficulty: 3,
      q: String.raw`Complete the notebook's conversion so that EUR prices stay as they are and MKD prices are divided by the rate.`,
      code: String.raw`df["price_eur"] = df["price"].____(df["currency"] == "EUR", df["price"] / MKD_PER_EUR)`,
      answers: ['where'],
      explain: String.raw`<code>where</code> keeps the value where the condition holds (EUR) and substitutes the other argument elsewhere. <code>mask</code> would do the opposite.` },

    { id: 'a1-q44', section: 's7', type: 'open', difficulty: 3,
      q: String.raw`Explain why a summary of the raw <code>price</code> column is misleading in this data set, how the notebook shows it, and what it does about it.`,
      model: String.raw`The column mixes EUR and MKD amounts; an MKD number is about 61.5 times larger than the same flat in EUR, so a pooled mean, median or skew is in no unit. The notebook shows it with a histogram of pooled prices (a second cluster far right), a box plot by currency on a log axis, and a table comparing pooled against per-currency count, median and skew (pooled skew 1.96, EUR 0.67, MKD 1.20). It converts every price to EUR at a fixed rate (<code>price_eur</code>) and computes the price per square metre (<code>eur_per_m2</code>), after which the skews are moderate (0.78 and 0.45).` },

    { id: 'a1-q45', section: 's8', type: 'mc', difficulty: 3,
      q: String.raw`What does this print?`,
      code: String.raw`s = pd.Series(["a", "b", "a", None])
print(s.value_counts(normalize=True).round(2).to_dict())`,
      options: ["{'a': 0.67, 'b': 0.33}", "{'a': 0.5, 'b': 0.25}", "{'a': 2, 'b': 1}", "{'a': 0.5, 'b': 0.25, nan: 0.25}"], answer: 0,
      explain: String.raw`<code>value_counts</code> ignores missing values by default, so shares are of the 3 non-missing values: 2/3 and 1/3. With <code>dropna=False</code> the denominator would be 4.` },

    { id: 'a1-q46', section: 's8', type: 'mc', difficulty: 3,
      q: String.raw`What does this print?`,
      code: String.raw`x = pd.Series([1, 2, 3, 4, 5])
y = pd.Series([1, 4, 9, 16, 1000])
print(round(x.corr(y, method="spearman"), 2))`,
      options: ['1.0', '0.72', '0.98', '0.0'], answer: 0,
      explain: String.raw`Spearman is Pearson on the ranks. The ranks of y are 1 to 5, the same as x, however large the last value is: 1.0. Pearson on the raw values is only 0.72, dragged down by the extreme value.` },

    { id: 'a1-q47', section: 's8', type: 'mc', difficulty: 2,
      q: String.raw`For <code>days_listed</code> and <code>views</code> Pearson is 0.51 and Spearman 0.64. Why is Spearman larger?`,
      options: [String.raw`The long tail of views weakens the straight-line fit more than it weakens the order`, String.raw`Spearman always gives larger values`, String.raw`Views is ordinal`, String.raw`Pearson measures causation`],
      answer: 0,
      explain: String.raw`Ranks do not grow with the distance of an extreme value, so Spearman is less sensitive to a long tail. Pearson measures closeness to a straight line.` },

    { id: 'a1-q48', section: 's8', type: 'mc', difficulty: 3,
      q: String.raw`What does this print?`,
      code: String.raw`df = pd.DataFrame({"g": ["a", "a", "b", "b", "b"], "v": [1, 3, 2, 4, 9]})
print(df.groupby("g")["v"].transform("mean").tolist())`,
      options: ['[2.0, 2.0, 5.0, 5.0, 5.0]', '[2.0, 5.0]', '[1, 3, 2, 4, 9]', '[5.0, 5.0, 5.0, 5.0, 5.0]'], answer: 0,
      explain: String.raw`<code>transform</code> returns one value per original row: the mean of the row's group (a: 2.0, b: 5.0). <code>agg("mean")</code> would return just two values.` },

    { id: 'a1-q49', section: 's8', type: 'mc', difficulty: 3,
      q: String.raw`What does this print?`,
      code: String.raw`t = pd.DataFrame({"s": ["x", "x", "y"], "v": [None, 2, 3]})
print(t.groupby("s").size().tolist(), t.groupby("s")["v"].count().tolist())`,
      options: ['[2, 1] [1, 1]', '[2, 1] [2, 1]', '[1, 1] [2, 1]', '[1, 1] [1, 1]'], answer: 0,
      explain: String.raw`<code>size</code> counts rows (x has 2, y has 1); <code>count</code> counts non-missing values of <code>v</code> (x has 1, y has 1).` },

    { id: 'a1-q50', section: 's8', type: 'fill', difficulty: 3,
      q: String.raw`Complete the named aggregation so the result has a column <code>listings</code> (rows per municipality) and <code>mean_eur_per_m2</code>.`,
      code: String.raw`df.groupby("municipality", observed=True).agg(
    listings=("listing_id", "____"),
    mean_eur_per_m2=("eur_per_m2", "mean"),
)`,
      answers: ['size'],
      explain: String.raw`<code>size</code> counts the rows of each group. <code>count</code> would also work here only because <code>listing_id</code> has no missing values; the difference is that count skips missing values.` },

    { id: 'a1-q51', section: 's8', type: 'mc', difficulty: 2,
      q: String.raw`The sizes of the groups of <code>df.groupby("condition", observed=True).size()</code> sum to 155, not 180. Why?`,
      options: [String.raw`Rows whose key is missing (25 listings without a condition) are dropped from the groups`, String.raw`<code>observed=True</code> deletes 25 rows`, String.raw`<code>size</code> ignores new builds`, String.raw`25 listings are duplicates`],
      answer: 0,
      explain: String.raw`<code>groupby</code> drops missing keys by default (<code>dropna=False</code> would keep them as a NaN group).` },

    { id: 'a1-q52', section: 's8', type: 'match', difficulty: 2,
      q: String.raw`Match each tool to the question it answers.`,
      pairs: [['value_counts(normalize=True)', 'What share of the listings has each label?'], ['groupby().agg(name=(col, fn))', 'What is the median price per m² in each municipality?'], ['pivot_table(index, columns, values, aggfunc)', 'What is the median in each combination of two labels?'], ['pd.crosstab(a, b, normalize="index")', 'Within each row label, what share has each column label?']],
      explain: String.raw`The four tools differ in the output shape: a Series of shares, one row per group, a two-label table of aggregated values, and a two-label table of counts or shares.` },

    { id: 'a1-q53', section: 's8', type: 'multi', difficulty: 2,
      q: String.raw`The heatmap of the median price per m² by municipality and condition masks every cell with fewer than 3 listings. Which statements are correct?`,
      options: [String.raw`A median of one or two listings is as noisy as its count suggests`, String.raw`The mask uses the counts from the pivot table with <code>aggfunc="size"</code>`, String.raw`Masked cells are filled with 0`, String.raw`It avoids reading too much into thin cells`],
      answer: [0, 1, 3],
      explain: String.raw`The notebook builds <code>cell_counts</code> with <code>aggfunc="size"</code> and passes <code>mask=cell_counts &lt; MIN_LISTINGS</code> to <code>sns.heatmap</code>; masked cells are blank, not zero.` },

    { id: 'a1-q54', section: 's8', type: 'open', difficulty: 3,
      q: String.raw`Compare Pearson's and Spearman's correlation coefficients: what does each measure, when do you prefer Spearman, and what must you remember when you interpret either?`,
      model: String.raw`Pearson's r measures how close the points lie to a straight line; Spearman's rho is Pearson's r computed on the ranks, so it measures how close the relationship is to monotonic. Prefer Spearman for a long tail, outliers, a monotonic but curved relationship or ordinal data, because a rank does not grow with the distance of an extreme value (days_listed against views: 0.51 against 0.64). Whichever you use, a correlation says that two columns move together, not which one moves the other or whether a third factor moves both: correlation is not causation. And r near 0 only rules out a linear relation; always draw the scatter plot.` },

    { id: 'a1-q55', section: 's9', type: 'order', difficulty: 2,
      q: String.raw`Order the stages of the exercise, from the first to the last.`,
      items: [String.raw`Request and check a page`, String.raw`Parse each listing into a record`, String.raw`Follow the pages and build one DataFrame`, String.raw`Collect the JS page and the JSON endpoint`, String.raw`Join the sources with <code>merge</code>`, String.raw`Classify columns and examine missing values`, String.raw`Summarise columns, relationships and groups`],
      explain: String.raw`Gathering (Part 1) precedes describing (Part 2). The join comes after all three sources are collected.` },

    { id: 'a1-q56', section: 's9', type: 'mc', difficulty: 3,
      q: String.raw`A scraper prints <code>0 listings</code> although the page shows listings in the browser. In which order should you check?`,
      options: [String.raw`Status code, then whether the data is in the raw <code>response.text</code>, then the selector`, String.raw`Selector first, then the network cable`, String.raw`Switch to <code>sync_playwright</code> immediately`, String.raw`Increase the timeout`],
      answer: 0,
      explain: String.raw`A non-200 response is an error page; a 200 with an empty container means a JavaScript-rendered page (Playwright or the JSON endpoint); only then look for a selector typo or a layout change.` },

    { id: 'a1-q57', section: 's9', type: 'mc', difficulty: 2,
      q: String.raw`Which pair of summaries do you report for a strongly right-skewed quantity such as <code>views</code>?`,
      options: ['Median and IQR', 'Mean and standard deviation', 'Mode and range', 'Variance and skewness only'], answer: 0,
      explain: String.raw`Extreme values barely move the median and the IQR, while the mean and standard deviation are pulled by the tail.` },

    { id: 'a1-q58', section: 's9', type: 'open', difficulty: 3,
      q: String.raw`Exam-style: the joined table has 180 rows, but <code>isna().sum()</code> shows 64 missing agencies, and the price column holds two currencies. Describe the checks you would run before modelling, and the problems each one would reveal.`,
      model: String.raw`Check dtypes and assign proper types (category, ordered category for condition, nullable boolean); check the join (validate, indicator, row counts) to rule out duplicate keys; count and map the missing values and cross them with candidate causes: the 64 missing agencies are exactly the private sellers (not applicable); elevator gaps cluster in old low buildings; condition gaps are commoner for private sellers, so none is random. Compare the price per currency, then convert to EUR and use the price per m² before any summary. Describe each column with centre and spread suited to its shape (median and IQR for the skewed views), draw histograms and box plots, check correlations with Spearman and a scatter plot, and remember that all of this is exploration: hypotheses, not proofs.` }
  ],

  flashcards: [
    { section: 's1', front: String.raw`What must you do right after <code>requests.get</code>, and why?`, back: String.raw`Call <code>raise_for_status()</code>: a 4xx/5xx body is an error page, not data, and <code>get</code> does not raise by itself.` },
    { section: 's1', front: String.raw`Status code families`, back: String.raw`2xx success; 3xx redirect (301/302, followed automatically); 4xx the client's request was at fault (404 not found, 429 too many requests); 5xx the server failed (500).` },
    { section: 's1', front: String.raw`<code>response.text</code> against <code>response.content</code> against <code>response.json()</code>`, back: String.raw`Decoded string / raw bytes / decoded JSON (dicts and lists). Bytes and characters differ for non-ASCII text.` },
    { section: 's1', front: String.raw`Why <code>timeout=10</code> on every request?`, back: String.raw`Without it a request can wait forever. It bounds the wait for connecting and for data; it is not a politeness delay.` },
    { section: 's1', front: String.raw`Scraping etiquette`, back: String.raw`Read robots.txt and the terms; honest User-Agent; pause between requests and back off on 429; do not refetch; prefer an official API.` },
    { section: 's2', front: String.raw`<code>select</code> against <code>select_one</code>`, back: String.raw`<code>select</code>: list of all matches, <code>[]</code> if none. <code>select_one</code>: first match or <code>None</code>.` },
    { section: 's2', front: String.raw`Selector for tag, class, id, descendant, child`, back: String.raw`<code>h2</code>, <code>.price</code>, <code>#listing-2563</code>, <code>ul.features li</code> (anywhere inside), <code>ul &gt; li</code> (direct child).` },
    { section: 's2', front: String.raw`<code>el["href"]</code> against <code>el.get("href")</code>`, back: String.raw`Index raises <code>KeyError</code> if the attribute is absent; <code>get</code> returns <code>None</code>.` },
    { section: 's2', front: String.raw`What does <code>get_text(strip=True)</code> do to <code>&lt;p&gt;&lt;span&gt;Price:&lt;/span&gt; 72 000 EUR&lt;/p&gt;</code>?`, back: String.raw`Strips each text piece and joins them with no separator: <code>'Price:72 000 EUR'</code> (plain <code>get_text()</code> gives <code>'Price: 72 000 EUR'</code>).` },
    { section: 's2', front: String.raw`Required against optional field in a parser`, back: String.raw`Required: always present, a missing element raises (layout changed). Optional: may be absent, becomes <code>None</code>/missing value.` },
    { section: 's2', front: String.raw`Regex for "72 000 EUR" and what <code>groups()</code> returns`, back: String.raw`<code>(\d[\d ]*) (EUR|MKD)</code>; <code>groups()</code> gives the tuple of captures <code>('72 000', 'EUR')</code>. <code>search</code> returns <code>None</code> if nothing matches.` },
    { section: 's2', front: String.raw`Clean "2 990 000" to a number`, back: String.raw`<code>int(text.replace(" ", ""))</code>, because <code>int("2 990 000")</code> raises <code>ValueError</code>.` },
    { section: 's3', front: String.raw`Next-link pagination loop: stop condition`, back: String.raw`<code>while url:</code>; set <code>url = urljoin(url, link["href"]) if link else None</code>; no next link ends it. Build the DataFrame once after the loop.` },
    { section: 's3', front: String.raw`Why <code>urljoin(url, href)</code>?`, back: String.raw`The link is relative to the current page; <code>urljoin</code> resolves it into a full URL.` },
    { section: 's3', front: String.raw`Four pagination styles`, back: String.raw`Next link; page number with a reported total; offset and limit (stop when fewer than limit); cursor (stop when none returned).` },
    { section: 's3', front: String.raw`Guard for a page-number API loop`, back: String.raw`<code>if len(collected) &gt;= body["total"] or not body["results"]: break</code>. The empty-page test prevents an endless loop when the total is never reached.` },
    { section: 's4', front: String.raw`Why does <code>requests</code> see an empty table on the market index?`, back: String.raw`The table is built by a script after load; <code>requests</code> downloads markup and runs no script.` },
    { section: 's4', front: String.raw`Playwright recipe in a notebook`, back: String.raw`<code>async with async_playwright()</code>, <code>chromium.launch()</code>, <code>new_page()</code>, <code>goto</code>, <code>wait_for_selector("#index td")</code>, <code>content()</code>, then Beautiful Soup. Async API because a notebook has an event loop.` },
    { section: 's4', front: String.raw`<code>tr:has(td)</code>`, back: String.raw`Selects rows that contain data cells, skipping the <code>th</code> header row.` },
    { section: 's5', front: String.raw`Why was the key 3673 duplicated in the stats?`, back: String.raw`The endpoint served the same record at the end of page 3 and the start of page 4 (positions 149 and 150): 181 records for 180 listings.` },
    { section: 's5', front: String.raw`<code>validate="one_to_one"</code>`, back: String.raw`Raises <code>MergeError</code> if either side repeats a key. <code>many_to_one</code>: only the right must be unique.` },
    { section: 's5', front: String.raw`<code>how</code> values`, back: String.raw`inner: keys on both sides; left: all left rows; right: all right rows; outer: all keys.` },
    { section: 's5', front: String.raw`What does <code>indicator=True</code> add?`, back: String.raw`A <code>_merge</code> column: both, left_only or right_only. Notebook: 180 / 0 / 0.` },
    { section: 's5', front: String.raw`What does <code>drop_duplicates()</code> compare?`, back: String.raw`Whole rows (all columns). A repeated key with different values survives.` },
    { section: 's6', front: String.raw`Anscombe's quartet`, back: String.raw`Four samples with the same means (9.0, 7.5), std (3.32, 2.03) and r = 0.82 but four different pictures. Always draw the data.` },
    { section: 's6', front: String.raw`Variable types of the listings`, back: String.raw`Continuous: price, area. Discrete: rooms, floor, floors, year_built, days_listed, views. Nominal: municipality, currency, seller, agency, elevator. Ordinal: condition. Identifier: listing_id.` },
    { section: 's6', front: String.raw`Ordered category and nullable boolean`, back: String.raw`<code>pd.Categorical(x, categories=[...], ordered=True)</code> sorts and compares by meaning. <code>astype("boolean")</code> keeps a missing value next to True/False.` },
    { section: 's6', front: String.raw`Three missingness patterns found`, back: String.raw`agency missing for every private seller (not applicable); elevator missing for about half of old, low buildings; condition missing more often for private sellers.` },
    { section: 's6', front: String.raw`Count the missing values per column`, back: String.raw`<code>df.isna().sum()</code>; the share: <code>df.isna().mean()</code>.` },
    { section: 's7', front: String.raw`Mean and median: when each`, back: String.raw`Mean and std for roughly symmetric data; median and IQR for skewed data or outliers.` },
    { section: 's7', front: String.raw`Sample variance and standard deviation`, back: String.raw`\( s^2 = \frac{1}{n-1}\sum (x_i-\bar{x})^2 \), \( s=\sqrt{s^2} \); pandas uses n-1, NumPy defaults to n.` },
    { section: 's7', front: String.raw`Box plot elements`, back: String.raw`Box = Q1 to Q3 (IQR), line = median, whiskers reach the furthest values within 1.5 IQR, points beyond are drawn separately.` },
    { section: 's7', front: String.raw`Skewness sign`, back: String.raw`Positive: long right tail; near 0: symmetric; negative: long left tail; beyond 1: strong. views 2.41, area 0.13.` },
    { section: 's7', front: String.raw`Why not pool EUR and MKD prices?`, back: String.raw`MKD numbers are about 61.5 times larger: pooled summaries are in no unit and the skew is inflated by the second cluster. Convert first.` },
    { section: 's8', front: String.raw`Pearson against Spearman`, back: String.raw`Pearson: closeness to a straight line. Spearman: Pearson on the ranks, monotonic relationship, robust to a long tail, fine for ordinal data.` },
    { section: 's8', front: String.raw`<code>size</code> against <code>count</code> in groupby`, back: String.raw`size counts rows; count counts non-missing values.` },
    { section: 's8', front: String.raw`<code>transform</code> against <code>agg</code>`, back: String.raw`<code>transform</code> returns one value per original row (group value repeated); <code>agg</code> one row per group.` },
    { section: 's8', front: String.raw`<code>value_counts(normalize=True)</code> and missing values`, back: String.raw`Shares are over the non-missing values unless <code>dropna=False</code>.` },
    { section: 's8', front: String.raw`Why mask pivot cells with fewer than 3 listings?`, back: String.raw`A median from one or two listings is as noisy as its count suggests.` }
  ],

  glossary: [
    { term: 'Status code', section: 's1', def: String.raw`The number in a response that says what happened: 200 success, 301/302 moved, 404 not found, 429 too many requests, 500 server failure.` },
    { term: 'raise_for_status()', section: 's1', def: String.raw`Method of a <code>Response</code> that raises <code>HTTPError</code> for a 4xx or 5xx status.` },
    { term: 'Timeout', section: 's1', def: String.raw`Argument that bounds how long a request waits, so a silent server raises an error instead of stalling.` },
    { term: 'User-Agent', section: 's1', def: String.raw`Request header that identifies the client; default <code>python-requests/x.y</code>.` },
    { term: 'robots.txt', section: 's1', def: String.raw`A file at the root of a site stating which paths automated clients may fetch; read it before scraping.` },
    { term: 'Rate limiting', section: 's1', def: String.raw`Limiting how fast requests are sent (by the server, or politely by the client) so the site is not overloaded; the server may answer 429.` },
    { term: 'Beautiful Soup', section: 's2', def: String.raw`Library that parses markup into a tree of elements and selects them with CSS selectors.` },
    { term: 'CSS selector', section: 's2', def: String.raw`A pattern that picks elements by tag, class, id, attribute, position or content (<code>article.listing h2</code>).` },
    { term: 'Descendant selector', section: 's2', def: String.raw`<code>a b</code>: an element b anywhere inside an element a. The child selector <code>a &gt; b</code> requires a direct child.` },
    { term: 'select / select_one', section: 's2', def: String.raw`All matches as a list (empty if none) / the first match or <code>None</code>.` },
    { term: 'Required and optional field', section: 's2', def: String.raw`Required: present in every record (absence raises). Optional: may be absent (becomes a missing value).` },
    { term: 'Regular expression', section: 's2', def: String.raw`A pattern language for text; parentheses capture groups, <code>groups()</code> returns them.` },
    { term: 'Record', section: 's2', def: String.raw`One scraped element turned into a dict of fields; a list of records becomes a DataFrame.` },
    { term: 'Pagination', section: 's3', def: String.raw`A result split across pages that the client must follow until exhausted (next link, page number and total, offset and limit, cursor).` },
    { term: 'urljoin', section: 's3', def: String.raw`Resolves a relative link against the current URL into a full URL.` },
    { term: 'JavaScript-rendered page', section: 's4', def: String.raw`A page whose content is created by a script after load, so the downloaded markup does not contain it.` },
    { term: 'Playwright', section: 's4', def: String.raw`Library that drives a real browser; used to get the rendered markup of script-built pages.` },
    { term: 'wait_for_selector', section: 's4', def: String.raw`Playwright call that waits until an element exists; the most reliable wait.` },
    { term: 'JSON API / endpoint', section: 's4', def: String.raw`A URL that returns data as JSON, usually paged; read with <code>.json()</code>.` },
    { term: 'Merge key', section: 's5', def: String.raw`The column the two tables are joined on (here <code>listing_id</code>).` },
    { term: 'Left join', section: 's5', def: String.raw`<code>how="left"</code>: keeps every row of the left frame, NaN where the right has no match.` },
    { term: 'validate', section: 's5', def: String.raw`<code>merge</code> argument that declares the expected key relation and raises <code>MergeError</code> when violated.` },
    { term: 'indicator', section: 's5', def: String.raw`<code>merge(..., indicator=True)</code> adds <code>_merge</code> saying where each row came from.` },
    { term: 'Exploratory data analysis (EDA)', section: 's6', def: String.raw`Looking at data before modelling: types, missingness, distributions, relationships; finds problems and forms hypotheses.` },
    { term: "Anscombe's quartet", section: 's6', def: String.raw`Four datasets with identical summary statistics and very different plots.` },
    { term: 'Nominal / ordinal variable', section: 's6', def: String.raw`Categorical without order / categorical with an order but no distances.` },
    { term: 'Discrete / continuous variable', section: 's6', def: String.raw`Quantitative with separate (whole-number) values / with values anywhere in a range.` },
    { term: 'Identifier', section: 's6', def: String.raw`A column that names a record (<code>listing_id</code>); not a quantity, so its mean means nothing.` },
    { term: 'Nullable boolean', section: 's6', def: String.raw`pandas <code>boolean</code> dtype that stores True, False and <code>&lt;NA&gt;</code>.` },
    { term: 'Missingness pattern', section: 's6', def: String.raw`Dependence of the presence of gaps on other columns (structural, building-dependent, seller-dependent).` },
    { term: 'Interquartile range (IQR)', section: 's7', def: String.raw`\( Q_3 - Q_1 \): the spread of the middle half of the values.` },
    { term: 'Skewness', section: 's7', def: String.raw`Measure of asymmetry; positive for a long right tail.` },
    { term: 'Whisker', section: 's7', def: String.raw`Box-plot line reaching the furthest value within 1.5 IQR of the box.` },
    { term: 'Mode', section: 's7', def: String.raw`The most frequent value; the only centre of a nominal variable.` },
    { term: 'Histogram bins', section: 's7', def: String.raw`The intervals into which a histogram divides a column; too few hide the shape, too many add noise.` },
    { term: 'Pearson correlation', section: 's8', def: String.raw`\( r_{xy} = s_{xy}/(s_x s_y) \): closeness to a straight line.` },
    { term: 'Spearman correlation', section: 's8', def: String.raw`Pearson correlation of the ranks: closeness to a monotonic relationship.` },
    { term: 'Named aggregation', section: 's8', def: String.raw`<code>agg(name=(column, function))</code>: names each result column.` },
    { term: 'Pivot table', section: 's8', def: String.raw`Crosses two labels and aggregates a value in each cell (<code>pivot_table</code>).` },
    { term: 'Crosstab', section: 's8', def: String.raw`Counts the combinations of two labels; <code>normalize="index"</code> turns rows into shares.` }
  ],

  cheats: [
    { title: 'requests essentials', html: String.raw`<pre class="code"><code>r = requests.get(url, params={"page": 2}, timeout=10)
r.raise_for_status()      # 4xx/5xx -> HTTPError
r.status_code, r.ok       # int, True below 400
r.text / r.content / r.json()</code></pre><ul><li>200 ok, 301/302 moved, 404 missing, 429 slow down, 500 server failed.</li></ul>` },
    { title: 'Beautiful Soup', html: String.raw`<pre class="code"><code>soup = BeautifulSoup(r.text, "lxml")
cards = soup.select("article.listing")   # list
one = card.select_one(".price")          # element or None
one.get_text(strip=True)
card["data-id"]      # KeyError if absent
card.get("data-id")  # None if absent</code></pre>` },
    { title: 'CSS selectors', html: String.raw`<table class="tbl compact"><tbody><tr><td><code>h2</code></td><td>tag</td></tr><tr><td><code>.price</code></td><td>class</td></tr><tr><td><code>#id</code></td><td>identifier</td></tr><tr><td><code>a b</code> / <code>a &gt; b</code></td><td>descendant / direct child</td></tr><tr><td><code>[data-id]</code></td><td>attribute</td></tr><tr><td><code>li:nth-of-type(2)</code></td><td>position</td></tr><tr><td><code>tr:has(td)</code></td><td>by content</td></tr></tbody></table>` },
    { title: 'Scrape one page into records', html: String.raw`<pre class="code"><code>def parse(card):
    amount, cur = PRICE.search(required_text(card, ".price")).groups()
    return {"price": int(amount.replace(" ", "")),
            "currency": cur,
            "condition": optional_text(card, ".condition")}</code></pre><ul><li>Required: raise. Optional: None.</li></ul>` },
    { title: 'Pagination loops', html: String.raw`<pre class="code"><code># next link
while url:
    ...
    url = urljoin(url, link["href"]) if link else None
# page number + total
while True:
    collected += body["results"]
    if len(collected) >= body["total"] or not body["results"]:
        break
    page_number += 1</code></pre>` },
    { title: 'Static or rendered?', html: String.raw`<ul><li>Data in the raw source: requests + Beautiful Soup.</li><li>Empty container + script: Playwright (<code>async_playwright</code>, <code>wait_for_selector</code>, <code>content()</code>) or call the JSON endpoint.</li></ul>` },
    { title: 'merge checklist', html: String.raw`<pre class="code"><code>a.merge(b, on="key", how="left",
        validate="one_to_one", indicator=True)</code></pre><ul><li>left = all left rows; inner = shared keys; outer = all keys.</li><li>Repeated key multiplies rows; validate raises.</li><li>drop_duplicates compares whole rows.</li></ul>` },
    { title: 'Types and missing values', html: String.raw`<pre class="code"><code>df.dtypes; df.info(); df.describe()
df[c] = df[c].astype("category")
pd.Categorical(x, categories=[...], ordered=True)
df["e"] = df["e"].astype("boolean")
df.isna().sum(); df.isna().mean()</code></pre>` },
    { title: 'Centre, spread, shape', html: String.raw`<table class="tbl compact"><tbody><tr><td>symmetric</td><td>mean, std</td></tr><tr><td>skewed / outliers</td><td>median, IQR</td></tr><tr><td>nominal</td><td>mode, counts</td></tr></tbody></table>\[ IQR=Q_3-Q_1,\quad \text{fences } Q_{1,3} \mp 1.5\,IQR \]<ul><li>skew &gt; 1: strongly right-skewed; var in squared units.</li></ul>` },
    { title: 'Mixed units fix', html: String.raw`<pre class="code"><code>df["price_eur"] = df["price"].where(
    df["currency"] == "EUR", df["price"] / 61.5)
df["eur_per_m2"] = df["price_eur"] / df["area"]</code></pre><ul><li>where keeps where True.</li></ul>` },
    { title: 'Relationships', html: String.raw`<pre class="code"><code>df[a].corr(df[b])                      # Pearson
df[a].corr(df[b], method="spearman")   # ranks</code></pre><ul><li>Spearman for tails, monotonic, ordinal.</li><li>Correlation is not causation; always plot.</li></ul>` },
    { title: 'Group summaries', html: String.raw`<pre class="code"><code>df.groupby("m", observed=True).agg(n=("id", "size"),
                                  mean=("x", "mean"))
df.groupby("m")["x"].transform("median")
df.pivot_table(index="m", columns="c", values="x",
               aggfunc="median", observed=True)
pd.crosstab(a, b, normalize="index")</code></pre><ul><li>size counts rows, count non-missing.</li><li>groupby drops missing keys.</li></ul>` }
  ]
};
