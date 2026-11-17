/* Lecture 3: Exploratory analysis, statistics and inference. Strings use String.raw so LaTeX survives. */
window.VNP_DATA = window.VNP_DATA || {};
window.VNP_DATA.l3 = {
  sections: [
    { id: 's1', title: 'Describing one variable' },
    { id: 's2', title: 'Probability and the normal distribution' },
    { id: 's3', title: 'Relationships and honest charts' },
    { id: 's4', title: 'From a sample to the population' },
    { id: 's5', title: 'Hypothesis testing' },
    { id: 's6', title: 'AI-assisted exploratory analysis' },
    { id: 's7', title: 'Summary and exam checklist' }
  ],

  questions: [
    { id: 'l3-q01', section: 's1', type: 'match', difficulty: 1,
      q: String.raw`Match each variable to its type.`,
      pairs: [[String.raw`Payment method (card, cash, voucher)`, 'Nominal'], [String.raw`Customer rating, 1 to 5 stars`, 'Ordinal'], [String.raw`Number of items in an order`, 'Discrete'], [String.raw`Delivery time in minutes`, 'Continuous']],
      explain: String.raw`Labels without an order are nominal; ordered labels are ordinal; counts are discrete; measurements on a scale are continuous.` },

    { id: 'l3-q02', section: 's1', type: 'mc', difficulty: 1,
      q: String.raw`Which measure of centre is robust to outliers?`,
      options: [String.raw`The mean`, String.raw`The median`, String.raw`The standard deviation`, String.raw`The range`],
      answer: 1,
      explain: String.raw`The median depends only on the middle of the sorted values. The mean uses every value; SD and range are measures of spread and are also sensitive to extremes.` },

    { id: 'l3-q03', section: 's1', type: 'num', difficulty: 1,
      q: String.raw`The 12 delivery times (12, 14, 15, 17, 18, 19, 21, 22, 25, 29, 34, 48) sum to 274 minutes. What is the sample mean, in minutes (one decimal)?`,
      answer: 22.8, tol: 0.05, unit: 'min',
      explain: String.raw`\( \bar x = 274/12 = 22.83 \approx 22.8 \) min.` },

    { id: 'l3-q04', section: 's1', type: 'num', difficulty: 2,
      q: String.raw`Ages 17, 19, 21, 22, 23, 23, 23, 38: the sum of squared deviations from the mean is 281.5. What is the sample variance \( s^2 \) (years², two decimals)?`,
      answer: 40.21, tol: 0.02, unit: 'years²',
      explain: String.raw`Divide by \( n-1=7 \): \( 281.5/7 = 40.21 \). Dividing by \( n=8 \) would wrongly give 35.19.` },

    { id: 'l3-q05', section: 's1', type: 'num', difficulty: 3,
      q: String.raw`Use the 12 delivery times with the lecture's quartiles \( Q_1=16.5 \) and \( Q_3=26 \). What is the upper box-plot fence \( Q_3+1.5\cdot IQR \) (two decimals)?`,
      answer: 40.25, tol: 0.01, unit: 'min',
      explain: String.raw`\( IQR=26-16.5=9.5 \); \( 1.5\times9.5=14.25 \); \( 26+14.25=40.25 \). The value 48 exceeds it and is flagged (not necessarily wrong).` },

    { id: 'l3-q06', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`The ages 17, 19, 21, 22, 23, 23, 23, 38 have mean 23.25 and median 22.5. Replace 38 by 68. What happens?`,
      options: [String.raw`The mean becomes 27.00 and the median stays 22.5`, String.raw`Both mean and median increase by 30`, String.raw`The mean stays 23.25 and the median becomes 27`, String.raw`Both stay unchanged`],
      answer: 0,
      explain: String.raw`The sum rises by 30, so \( \bar x=216/8=27 \). The middle values 22 and 23 do not change, so the median remains 22.5.` },


    { id: 'l3-q08', section: 's1', type: 'tf', difficulty: 1,
      q: String.raw`For a right-skewed variable such as delivery time, the mean is usually larger than the median.`,
      answer: true,
      explain: String.raw`The long tail of large values pulls the mean up toward the tail (here 22.8 against 20).` },

    { id: 'l3-q09', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`Why does the sample variance divide by \( n-1 \) instead of \( n \)?`,
      options: [String.raw`The deviations are measured from \( \bar x \), which was estimated from the same data, so only \( n-1 \) of them are free`, String.raw`To make the SD smaller for large samples`, String.raw`Because the range is \( n-1 \) wide`, String.raw`Because the median is the \( (n-1) \)th value`],
      answer: 0,
      explain: String.raw`The deviations from \( \bar x \) always sum to 0, so they carry \( n-1 \) degrees of freedom. Dividing by \( n \) would underestimate the population variance.` },

    { id: 'l3-q10', section: 's1', type: 'mc', difficulty: 2,
      q: String.raw`A box plot flags a point as an outlier when it lies...`,
      options: [String.raw`more than 1.5·IQR beyond \( Q_1 \) or \( Q_3 \)`, String.raw`more than 1 SD from the mean`, String.raw`beyond the 90th percentile`, String.raw`above the mean`],
      answer: 0,
      explain: String.raw`Tukey's rule: whiskers extend to the last values within 1.5·IQR of the box; points beyond are flagged. Flagged does not mean wrong.` },

    { id: 'l3-q11', section: 's1', type: 'mc', difficulty: 3,
      q: String.raw`Which summary and chart suit a heavily right-skewed numeric variable such as household income?`,
      options: [String.raw`Median and IQR; histogram or box plot`, String.raw`Mean and SD; pie chart`, String.raw`Counts and percentages; bar chart`, String.raw`Mode only; scatter plot`],
      answer: 0,
      explain: String.raw`Skewed numeric data: median, quartiles; histogram and box plot show the shape. Counts and % are for categories; the mean and SD are dragged by the tail.` },

    { id: 'l3-q12', section: 's1', type: 'fill', difficulty: 2,
      q: String.raw`"90 % of orders arrive within 30 minutes" is a statement about the 90th ____, not about the mean.`,
      answers: ['percentile', 'P90'],
      explain: String.raw`A percentile cuts the sorted data so that a given share lies below it.` },

    { id: 'l3-q13', section: 's1', type: 'num', difficulty: 3,
      q: String.raw`Values 3, 5, 7, 9, 11, 40. Compute the sample standard deviation (divide by \( n-1 \); two decimals).`,
      answer: 13.77, tol: 0.02,
      explain: String.raw`\( \bar x=12.5 \); squared deviations 90.25, 56.25, 30.25, 12.25, 2.25, 756.25 sum to 947.5; \( s^2=947.5/5=189.5 \); \( s=13.77 \). The value 40 alone contributes 756.25.` },

    { id: 'l3-q14', section: 's1', type: 'open', difficulty: 3,
      q: String.raw`A table codes payment method as card = 1, cash = 2, voucher = 3 and the software reports an "average payment method" of 1.8. Explain what is wrong and which summary to use instead.`,
      model: String.raw`Payment method is a nominal variable: the numbers are only labels with no order or distance, so arithmetic on them is meaningless even though software computes it. Use counts and percentages per category (and the mode), shown in a bar chart.` },

    { id: 'l3-q15', section: 's2', type: 'num', difficulty: 2,
      q: String.raw`Adult heights are about \( N(175, 7^2) \) cm. What is the z-score of a person 189 cm tall?`,
      answer: 2, tol: 0.01,
      explain: String.raw`\( z=(189-175)/7=2 \): two SDs above the mean, taller than about 97.5 % of people.` },

    { id: 'l3-q16', section: 's2', type: 'mc', difficulty: 1,
      q: String.raw`In a normal distribution, about what share of values lies within 2 standard deviations of the mean?`,
      options: [String.raw`95 %`, String.raw`68 %`, String.raw`99.7 %`, String.raw`50 %`],
      answer: 0,
      explain: String.raw`68 % within 1σ, 95 % within 2σ, 99.7 % within 3σ.` },

    { id: 'l3-q17', section: 's2', type: 'num', difficulty: 2,
      q: String.raw`Heights are \( N(175,7^2) \). Using the 68–95–99.7 rule, what is the lower limit (cm) of the interval containing about 95 % of adults?`,
      answer: 161, tol: 0.1, unit: 'cm',
      explain: String.raw`\( 175-2\cdot7=161 \) cm (upper limit 189 cm).` },

    { id: 'l3-q18', section: 's2', type: 'tf', difficulty: 2,
      q: String.raw`For a continuous variable, the height of the density curve at a point is the probability of that exact value.`,
      answer: false,
      explain: String.raw`Probability is the <em>area</em> under the curve. One exact value has probability 0; density height can even exceed 1.` },

    { id: 'l3-q19', section: 's2', type: 'num', difficulty: 3,
      q: String.raw`Heights \( N(175,7^2) \): what is the probability that a person is taller than 182 cm (three decimals)? (Use the rule: 68 % lie within 1σ.)`,
      answer: 0.159, tol: 0.01,
      explain: String.raw`182 is \( z=1 \). Within ±1σ there are 68.3 %, so each tail has \( (1-0.683)/2=0.159 \).` },

    { id: 'l3-q20', section: 's2', type: 'mc', difficulty: 3,
      q: String.raw`Delivery times have mean 22.8 and SD 10.2 and a right-skewed histogram. A colleague says "95 % of deliveries lie within \( 22.8\pm2\cdot10.2 \)". What is the issue?`,
      options: [String.raw`The 68–95–99.7 rule holds for normal data only; this distribution is skewed`, String.raw`It should be \( \pm3 \) SD for 95 %`, String.raw`The SD should be divided by \( \sqrt n \)`, String.raw`Nothing, the rule holds for every distribution`],
      answer: 0,
      explain: String.raw`The rule is a property of the normal curve; check the histogram first. (SD/\( \sqrt n \) is the standard error of the mean, a different thing.)` },



    { id: 'l3-q23', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`A scatter plot shows a clear parabola (y depends strongly on x) and Pearson's r = 0.06. Why?`,
      options: [String.raw`r measures only linear relationships`, String.raw`r is always close to 0 for curves`, String.raw`The sample is too small`, String.raw`r measures causation`],
      answer: 0,
      explain: String.raw`A symmetric U-shape has no linear trend, so r ≈ 0 although the dependence is strong. Spearman's ρ would also be near 0 here because the relationship is not monotone.` },

    { id: 'l3-q24', section: 's3', type: 'num', difficulty: 3,
      q: String.raw`For x = 1, 2, 3, 4, 5 and y = 2, 4, 5, 4, 5 compute Pearson's r (two decimals).`,
      answer: 0.77, tol: 0.01,
      explain: String.raw`\( \sum(x-\bar x)(y-\bar y)=6 \), \( \sum(x-\bar x)^2=10 \), \( \sum(y-\bar y)^2=6 \): \( r=6/\sqrt{60}=0.775 \).` },

    { id: 'l3-q25', section: 's3', type: 'tf', difficulty: 1,
      q: String.raw`Ice-cream sales and drownings are positively correlated; therefore ice cream causes drowning.`,
      answer: false,
      explain: String.raw`Both rise in summer: a confounder. Correlation is not causation.` },

    { id: 'l3-q26', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`Spearman's ρ differs from Pearson's r because it is...`,
      options: [String.raw`r computed on the ranks, so it captures any monotone relationship and is less affected by extremes`, String.raw`r computed on squared values`, String.raw`always larger than r`, String.raw`a measure of causation`],
      answer: 0,
      explain: String.raw`In the lecture's curved-but-rising example r = 0.87 and ρ = 0.94: the ranks straighten out a monotone curve.` },

    { id: 'l3-q27', section: 's3', type: 'num', difficulty: 2,
      q: String.raw`Kidney stones, treatment B: 234 of 270 small stones and 55 of 80 large stones were treated successfully. What is B's overall success rate in percent (one decimal)?`,
      answer: 82.6, tol: 0.1, unit: '%',
      explain: String.raw`\( (234+55)/(270+80)=289/350=82.6\,\% \), which is higher than A's 78 % although A wins within each stone size: Simpson's paradox.` },

    { id: 'l3-q28', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`Why does treatment A look worse overall in the kidney-stone data although it is better for small and for large stones?`,
      options: [String.raw`A was given mostly to the harder large-stone cases (263 of 350), which succeed less often for everyone`, String.raw`A is a worse treatment`, String.raw`The sample is too small`, String.raw`B was tested on more patients`],
      answer: 0,
      explain: String.raw`Both groups have 350 patients. The mix of cases, not the treatment, drives the totals. Compare within strata.` },

    { id: 'l3-q29', section: 's3', type: 'mc', difficulty: 2,
      q: String.raw`A bar chart of mean alcohol per cultivar (13.74 vs 12.28) uses a y-axis starting at 12. What is wrong?`,
      options: [String.raw`Bars encode value by length, so the axis must start at zero; here bar 1 looks about 6 times taller although the true ratio is 1.12`, String.raw`Nothing; any axis range is fine`, String.raw`The bars should be pie slices`, String.raw`The axis should end at the maximum value`],
      answer: 0,
      explain: String.raw`Dot plots and line charts may start above zero (position carries the value) but bars may not.` },

    { id: 'l3-q30', section: 's3', type: 'multi', difficulty: 2,
      q: String.raw`Which are listed as ways charts mislead?`,
      options: [String.raw`A truncated axis on a bar chart`, String.raw`Two y-axes with unrelated scales`, String.raw`A hand-picked time window`, String.raw`Using a histogram with equal bins`],
      answer: [0, 1, 2],
      explain: String.raw`Equal-width bins are the standard histogram construction; the other three, plus 3-D effects, distort the message.` },


    { id: 'l3-q32', section: 's3', type: 'open', difficulty: 3,
      q: String.raw`At Berkeley in 1973 45 % of 2,691 men but only 30 % of 1,835 women were admitted overall, yet in 4 of the 6 departments women were admitted at a higher rate. Explain how this is possible and what lesson it carries.`,
      model: String.raw`Simpson's paradox: 51 % of the men but only 7 % of the women applied to departments A and B, which admit most applicants; women applied mostly to harder departments. The overall rate is a weighted average of the department rates with different weights per sex. Lesson: before comparing totals, ask what else differs between the groups and stratify; whether the comparison is fair is a causal question, not only a statistical one.` },

    { id: 'l3-q33', section: 's4', type: 'mc', difficulty: 2,
      q: String.raw`In 1936 the Literary Digest collected 2.4 million answers and still predicted the wrong winner, while Gallup with about 50,000 got it right. What does this show?`,
      options: [String.raw`A larger sample does not fix selection bias`, String.raw`Small samples are always better`, String.raw`Polls are never reliable`, String.raw`The CLT fails for large n`],
      answer: 0,
      explain: String.raw`The Digest sampled telephone and car-owner lists (wealthier voters): systematically different from the population. Size reduces random error, not bias.` },

    { id: 'l3-q34', section: 's4', type: 'mc', difficulty: 1,
      q: String.raw`The standard deviation of a statistic (such as the mean or median) across repeated samples is called...`,
      options: [String.raw`the standard error`, String.raw`the variance of the data`, String.raw`the interquartile range`, String.raw`the margin of the p-value`],
      answer: 0,
      explain: String.raw`The standard error is the SD of the sampling distribution: the typical error of one sample statistic.` },

    { id: 'l3-q35', section: 's4', type: 'num', difficulty: 2,
      q: String.raw`A sample of n = 100 has s = 10. What is the standard error of the mean?`,
      answer: 1, tol: 0.01,
      explain: String.raw`\( SE=s/\sqrt n=10/10=1 \).` },


    { id: 'l3-q37', section: 's4', type: 'tf', difficulty: 2,
      q: String.raw`The central limit theorem says that the raw data become normal as the sample grows.`,
      answer: false,
      explain: String.raw`The data keep their shape. It is the distribution of the <em>sample mean</em> that becomes approximately normal.` },

    { id: 'l3-q38', section: 's4', type: 'order', difficulty: 2,
      q: String.raw`Order the steps of the percentile bootstrap.`,
      items: [String.raw`Take the observed sample as a stand-in for the population`, String.raw`Draw n values with replacement, many times (e.g. B = 10,000)`, String.raw`Recompute the statistic on every resample`, String.raw`Take the 2.5 % and 97.5 % quantiles as the 95 % interval`],
      explain: String.raw`Sample, resample, recompute, interval.` },

    { id: 'l3-q39', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`Which is the correct interpretation of the 95 % confidence interval [16.4, 29.3] min for the mean delivery time?`,
      options: [String.raw`The method used to build it captures the true mean in about 95 % of repeated samples`, String.raw`There is a 95 % probability that the true mean lies in this particular interval`, String.raw`95 % of all deliveries take between 16.4 and 29.3 min`, String.raw`The next sample mean will fall inside with 95 % probability`],
      answer: 0,
      explain: String.raw`The 95 % describes the <em>method</em>. This one interval either contains μ or not. The interval is about the mean, not about individual deliveries (which range 12–48).` },

    { id: 'l3-q40', section: 's4', type: 'num', difficulty: 3,
      q: String.raw`A sample has n = 100, mean 50.5 and s = 10. Using 1.96, what is the upper limit of the 95 % CI for the mean (two decimals)?`,
      answer: 52.46, tol: 0.02,
      explain: String.raw`\( SE=1 \), margin \( 1.96 \); \( 50.5+1.96=52.46 \) (lower limit 48.54).` },

    { id: 'l3-q41', section: 's4', type: 'multi', difficulty: 2,
      q: String.raw`What makes a confidence interval narrower?`,
      options: [String.raw`A larger sample`, String.raw`A lower confidence level (95 % instead of 99 %)`, String.raw`Less variable data (smaller s)`, String.raw`A higher confidence level`],
      answer: [0, 1, 2],
      explain: String.raw`Width \( \approx 2t^*s/\sqrt n \): it shrinks with larger n and smaller s, and widens with a higher confidence level (more certainty costs precision).` },

    { id: 'l3-q42', section: 's4', type: 'mc', difficulty: 3,
      q: String.raw`The same 12 delivery times give a t interval for the mean [16.4, 29.3] and a bootstrap interval [17.9, 28.9]. Why is the bootstrap interval not symmetric around 22.8?`,
      options: [String.raw`The bootstrap follows the skew of the data (shorter below, longer above); the t formula is symmetric by construction`, String.raw`The bootstrap has a smaller B`, String.raw`The bootstrap is always wrong`, String.raw`The t interval used the median`],
      answer: 0,
      explain: String.raw`The t interval is \( \bar x\pm t^*SE \). The bootstrap percentiles reflect the actual, right-skewed resampling distribution.` },


    { id: 'l3-q44', section: 's4', type: 'num', difficulty: 3,
      q: String.raw`Delivery times: \( \bar x=22.83 \), \( s=10.15 \), \( n=12 \), critical value \( t^*_{11}=2.20 \). What is the margin of error of the 95 % CI for the mean (one decimal)?`,
      answer: 6.4, tol: 0.1, unit: 'min',
      explain: String.raw`\( SE=10.15/\sqrt{12}=2.93 \); margin \( =2.20\times2.93=6.45 \approx 6.4 \) (6.45 rounds either way), giving [16.4, 29.3].` },

    { id: 'l3-q45', section: 's4', type: 'open', difficulty: 3,
      q: String.raw`Explain in your own words what "95 % confidence" means and name two common wrong readings.`,
      model: String.raw`It describes the method: if we repeated the sampling and interval construction many times, about 95 % of the intervals would contain the true parameter. One computed interval either contains it or not. Wrong readings: "there is a 95 % probability that μ lies in this interval", "95 % of the data lie in the interval", "a new sample mean falls in it with 95 % probability".` },

    { id: 'l3-q46', section: 's5', type: 'mc', difficulty: 1,
      q: String.raw`What does a p-value measure?`,
      options: [String.raw`How surprising the data (or more extreme) are if \( H_0 \) were true`, String.raw`The probability that \( H_0 \) is true`, String.raw`The probability that \( H_1 \) is true`, String.raw`The size of the effect`],
      answer: 0,
      explain: String.raw`\( p=P(\text{data at least this extreme}\mid H_0) \). It is not \( P(H_0) \) and says nothing about effect size.` },

    { id: 'l3-q47', section: 's5', type: 'order', difficulty: 2,
      q: String.raw`Order the five steps of a hypothesis test.`,
      items: [String.raw`State \( H_0 \) and \( H_1 \)`, String.raw`Choose \( \alpha \) before seeing the data`, String.raw`Compute the test statistic`, String.raw`Compute the p-value`, String.raw`Compare p with \( \alpha \) and decide (report effect and interval)`],
      explain: String.raw`Steps 1 and 2 come before the data; changing them afterwards invalidates the test.` },

    { id: 'l3-q48', section: 's5', type: 'mc', difficulty: 2,
      q: String.raw`The new routing app gives t = 2.30, p = 0.033 with \( \alpha=0.05 \). What is the correct conclusion?`,
      options: [String.raw`Reject \( H_0 \): chance alone is a poor explanation of the saving`, String.raw`The probability that the app has no effect is 3.3 %`, String.raw`Accept \( H_0 \)`, String.raw`The app saves exactly 2.3 minutes`],
      answer: 0,
      explain: String.raw`\( p<\alpha \) so reject. p is not the probability of \( H_0 \), and t is a standardised distance (2.3 standard errors), not minutes.` },

    { id: 'l3-q49', section: 's5', type: 'mc', difficulty: 1,
      q: String.raw`A type I error is...`,
      options: [String.raw`rejecting a true \( H_0 \) (false alarm), probability \( \alpha \)`, String.raw`failing to reject a false \( H_0 \) (missed effect), probability \( \beta \)`, String.raw`rejecting a false \( H_0 \)`, String.raw`accepting a true \( H_0 \)`],
      answer: 0,
      explain: String.raw`Type I = false alarm (fire alarm without a fire). Type II = missed effect (sick patient sent home).` },

    { id: 'l3-q50', section: 's5', type: 'tf', difficulty: 2,
      q: String.raw`If a test does not reject \( H_0 \), we have shown that \( H_0 \) is true.`,
      answer: false,
      explain: String.raw`"Not guilty" does not mean innocent: the data were simply not surprising enough. The test never proves \( H_0 \).` },

    { id: 'l3-q51', section: 's5', type: 'multi', difficulty: 3,
      q: String.raw`What increases the power of a test?`,
      options: [String.raw`A larger sample`, String.raw`A larger true effect`, String.raw`A larger \( \alpha \)`, String.raw`A stricter (smaller) \( \alpha \)`],
      answer: [0, 1, 2],
      explain: String.raw`A stricter \( \alpha \) makes \( \beta \) larger and lowers the power. Larger n, larger effect and larger \( \alpha \) raise it.` },

    { id: 'l3-q52', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`Two-sample t-test: mean times 52.0 s and 45.3 s, standard error of the difference 2.29. Compute t (two decimals).`,
      answer: 2.93, tol: 0.02,
      explain: String.raw`\( t=(52.0-45.3)/2.29=6.7/2.29=2.93 \): the difference is about three standard errors. With p = 0.005 reject \( H_0 \).` },

    { id: 'l3-q53', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`Claim: 70 % of deliveries are on time. In 60 deliveries 50 were on time and 10 late. What is the expected number on time under \( H_0 \)?`,
      answer: 42, tol: 0.01,
      explain: String.raw`\( 0.70\times60=42 \) on time and 18 late. \( \chi^2=8^2/42+8^2/18=5.08 \), df 1, p = 0.024.` },

    { id: 'l3-q54', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`Observed on time / late = 90 / 30 out of 120; \( H_0 \): 80 % on time. Compute \( \chi^2 \) (three decimals).`,
      answer: 1.875, tol: 0.005,
      explain: String.raw`Expected 96 and 24. \( 36/96+36/24=0.375+1.5=1.875 \); df = 1; the 5 % critical value 3.84 is not reached (p = 0.171), so do not reject.` },

    { id: 'l3-q55', section: 's5', type: 'num', difficulty: 2,
      q: String.raw`A 3×4 contingency table is tested for independence with a χ² test. How many degrees of freedom?`,
      answer: 6, tol: 0.01,
      explain: String.raw`\( df=(r-1)(c-1)=2\times3=6 \).` },

    { id: 'l3-q56', section: 's5', type: 'num', difficulty: 3,
      q: String.raw`In a 2×2 table the row totals are 60 and 40, the column totals are 70 and 30, and the grand total is 100. What is the expected count of the cell in row 1, column 1?`,
      answer: 42, tol: 0.01,
      explain: String.raw`\( E=\dfrac{60\times70}{100}=42 \).` },

    { id: 'l3-q57', section: 's5', type: 'mc', difficulty: 3,
      q: String.raw`A one-sample t-test of \( H_0:\mu=30 \) with \( \bar x=22.83 \), \( s=10.15 \), \( n=12 \) gives t = −2.45. How does it relate to the 95 % CI [16.4, 29.3]?`,
      options: [String.raw`30 lies outside the interval, consistent with rejecting \( H_0 \) at 0.05`, String.raw`30 lies inside the interval, so \( H_0 \) is rejected`, String.raw`They are unrelated`, String.raw`The CI shows that \( H_0 \) is true`],
      answer: 0,
      explain: String.raw`A two-sided test at 5 % rejects \( \mu_0 \) exactly when \( \mu_0 \) is outside the 95 % CI. The critical value is \( t^*_{11}=2.20 \) and \( |t|=2.45 \) exceeds it.` },

    { id: 'l3-q58', section: 's5', type: 'match', difficulty: 2,
      q: String.raw`Match each situation to the appropriate analysis.`,
      pairs: [[String.raw`Mean time of two independent user groups`, 'Two-sample (Welch) t-test'], [String.raw`Is the share on time 70 %?`, 'Chi-squared test'], [String.raw`Interval for a median`, 'Bootstrap percentile interval'], [String.raw`Time saved by the same 20 couriers with and without the app`, 'Paired / one-sample t-test']],
      explain: String.raw`Independent means: Welch. Counts against a claimed split: χ². Median has no simple formula: bootstrap. Paired data: t-test on the differences.` },

    { id: 'l3-q59', section: 's5', type: 'open', difficulty: 3,
      q: String.raw`Explain the difference between type I and type II errors in the routing-app example, and say which one you control directly.`,
      model: String.raw`Type I: concluding that the app changes delivery times when it does not (false alarm), probability \( \alpha \). Type II: concluding there is no effect although the app really changes times (missed effect), probability \( \beta \); power \( =1-\beta \). We control \( \alpha \) directly by choosing it before the data; \( \beta \) depends on the sample size and the true effect size and rises when \( \alpha \) is made stricter.` },

    { id: 'l3-q60', section: 's6', type: 'mc', difficulty: 2,
      q: String.raw`In the profiling alert rules of the lecture, a column is flagged "skewed" when...`,
      options: [String.raw`|skewness| > 1`, String.raw`mean > median`, String.raw`more than 10 % of values are missing`, String.raw`it has a single distinct value`],
      answer: 0,
      explain: String.raw`Malic acid (+1.03) and magnesium (+1.09) cross the threshold. "Constant" and "missing" are separate alerts. Thresholds are rules of thumb.` },


    { id: 'l3-q62', section: 's6', type: 'tf', difficulty: 2,
      q: String.raw`If an AI-generated analysis passes the review checklist, it is guaranteed to be correct.`,
      answer: false,
      explain: String.raw`Passing makes it auditable, not automatically correct: a biased sample stays biased.` },

    { id: 'l3-q63', section: 's6', type: 'mc', difficulty: 3,
      q: String.raw`The profile shows malic acid with mean 2.34, median 1.87 and skewness +1.03, and alcohol with mean 13.00, median 13.05 and skewness −0.05. What do you report?`,
      options: [String.raw`Median and IQR for malic acid; mean and SD are fine for alcohol`, String.raw`Mean and SD for both`, String.raw`Median and IQR for alcohol; mean and SD for malic acid`, String.raw`Mode for both`],
      answer: 0,
      explain: String.raw`Malic acid is right-skewed (mean above median, skewness above 1); alcohol is symmetric (mean ≈ median).` },

    { id: 'l3-q64', section: 's7', type: 'num', difficulty: 3,
      q: String.raw`n = 25, mean 48, SD 10. Test \( H_0:\mu=45 \). Compute the t statistic (one decimal).`,
      answer: 1.5, tol: 0.05,
      explain: String.raw`\( SE=10/\sqrt{25}=2 \); \( t=(48-45)/2=1.5 \), df 24. The two-sided critical value is 2.064, so do not reject (p = 0.147).` },

    { id: 'l3-q65', section: 's7', type: 'mc', difficulty: 2,
      q: String.raw`A column of house prices has mean 310,000, median 240,000 and one value of 4 million. Which summary do you report?`,
      options: [String.raw`Median and IQR, after checking the 4 million is real`, String.raw`The mean only`, String.raw`The mode`, String.raw`Delete the 4 million and report the mean`],
      answer: 0,
      explain: String.raw`Skewed numeric data with an outlier: median and IQR. First check whether the outlier is an error or a real case; do not delete it just because it is inconvenient.` },


    { id: 'l3-q67', section: 's7', type: 'fill', difficulty: 3,
      q: String.raw`A confidence interval for a mean has the form estimate ± critical value × ____.`,
      answers: ['standard error', 'SE', 's/sqrt(n)'],
      explain: String.raw`\( \bar x\pm t^*\cdot s/\sqrt n \).` },

    { id: 'l3-q68', section: 's7', type: 'open', difficulty: 3,
      q: String.raw`For the 12 delivery times (12, 14, 15, 17, 18, 19, 21, 22, 25, 29, 34, 48) write a short report: which centre and spread do you report, is 48 an outlier, and what interval do you give for the typical time? Show the numbers.`,
      model: String.raw`The data are right-skewed (mean 22.8 > median 20). Report median 20 min with IQR 9.5 (\( Q_1=16.5 \), \( Q_3=26 \)). The upper fence is \( 26+1.5\cdot9.5=40.25 \), so 48 is flagged as an outlier, but it should be checked, not deleted. A bootstrap 95 % interval for the median is [16.0, 27.0] min; for the mean the t interval is \( 22.8\pm2.20\cdot10.15/\sqrt{12} \) = [16.4, 29.3]. Write "20 min (95 % CI 16–27)"; with only 12 values neither 95 % is guaranteed.` }
  ],

  flashcards: [
    { section: 's1', front: String.raw`Parameter vs statistic`, back: String.raw`A <strong>parameter</strong> describes the population (Greek: \( \mu,\sigma \)); a <strong>statistic</strong> is computed from the sample (Latin: \( \bar x, s \)).` },
    { section: 's1', front: String.raw`The four variable types`, back: String.raw`Categorical: <strong>nominal</strong> (no order), <strong>ordinal</strong> (ordered). Numerical: <strong>discrete</strong> (counts), <strong>continuous</strong> (any value on a scale).` },
    { section: 's1', front: String.raw`What does the height of a histogram bar show?`, back: String.raw`The <strong>count</strong> of values in that bin. Bin width changes the picture: too wide hides detail, too narrow shows noise.` },
    { section: 's1', front: String.raw`Right-skewed distribution: mean vs median`, back: String.raw`Long tail of large values pulls the <strong>mean above the median</strong> (incomes, delivery times). Skewness \( g_1>0 \).` },
    { section: 's1', front: String.raw`Mean and median of ages 17, 19, 21, 22, 23, 23, 23, 38`, back: String.raw`Mean \( 186/8=23.25 \), median \( (22+23)/2=22.5 \). Replace 38 by 68: mean 27.00, median still 22.5.` },
    { section: 's1', front: String.raw`Sample variance and SD formula`, back: String.raw`\( s^2=\dfrac{\sum(x_i-\bar x)^2}{n-1} \), \( s=\sqrt{s^2} \). Ages: \( 281.5/7=40.21 \), \( s=6.34 \).` },
    { section: 's1', front: String.raw`Why divide by \( n-1 \)?`, back: String.raw`Deviations are measured from \( \bar x \), estimated from the same data; they sum to 0 so only \( n-1 \) are free.` },
    { section: 's1', front: String.raw`Quartiles and IQR of the 12 deliveries`, back: String.raw`\( Q_1=16.5 \), median 20, \( Q_3=26 \), \( IQR=9.5 \) min.` },
    { section: 's1', front: String.raw`Box-plot outlier rule`, back: String.raw`Flag values beyond \( Q_1-1.5\,IQR \) or \( Q_3+1.5\,IQR \). Deliveries: upper fence 40.25, so 48 is flagged. Flagged ≠ wrong.` },
    { section: 's1', front: String.raw`Summary by type and shape`, back: String.raw`Categorical: counts and %. Symmetric numeric: mean and SD. Skewed numeric: median and IQR. When in doubt, report both and show the plot.` },
    { section: 's2', front: String.raw`Probability for discrete vs continuous variables`, back: String.raw`Discrete: bar heights, summing to 1. Continuous: <strong>area under the density</strong>; one exact value has probability 0.` },
    { section: 's2', front: String.raw`68–95–99.7 rule`, back: String.raw`For normal data: about 68 % within \( \mu\pm1\sigma \), 95 % within \( 2\sigma \), 99.7 % within \( 3\sigma \). Heights \( N(175,7^2) \): 95 % in [161, 189].` },
    { section: 's2', front: String.raw`z-score`, back: String.raw`\( z=(x-\mu)/\sigma \): number of SDs from the mean. 189 cm → \( z=2 \) (taller than ≈97.5 %).` },
    { section: 's2', front: String.raw`Cumulative probability \( F(x) \)`, back: String.raw`\( F(x)=P(X\le x) \): the area to the left of \( x \).` },
    { section: 's3', front: String.raw`Pearson's r`, back: String.raw`\( r=s_{xy}/(s_xs_y) \), range −1 to +1; measures <strong>linear</strong> association only. Parabola: r ≈ 0.06 despite strong dependence.` },
    { section: 's3', front: String.raw`Spearman's \( \rho \)`, back: String.raw`r computed on the <strong>ranks</strong>: captures monotone relationships, less sensitive to extremes.` },
    { section: 's3', front: String.raw`Simpson's paradox`, back: String.raw`A comparison that holds in every group reverses in the total because the groups differ in mix. Kidney stones: A wins 93 vs 87 and 73 vs 69, but B wins overall 83 vs 78.` },
    { section: 's3', front: String.raw`Bar chart vs pie chart`, back: String.raw`Bars use lengths on a common scale (accurate); pies use angles and areas (poor). Pie only for 2–3 parts.` },
    { section: 's3', front: String.raw`Truncated bar-chart axis`, back: String.raw`A bar's length carries the value, so the axis must start at 0. Axis at 12 makes a true ratio of 1.12 look like 6.3. Dot and line charts may start above zero.` },
    { section: 's4', front: String.raw`Selection bias`, back: String.raw`The way a sample is chosen makes it systematically different from the population (Literary Digest 1936). A bigger sample does not fix it.` },
    { section: 's4', front: String.raw`Sampling distribution and standard error`, back: String.raw`The distribution of a statistic over many samples; its SD is the <strong>standard error</strong>.` },
    { section: 's4', front: String.raw`Central limit theorem`, back: String.raw`The mean of many independent values is approximately normal whatever the data shape; \( SE=\sigma/\sqrt n \). Four times the data halves the SE.` },
    { section: 's4', front: String.raw`Four steps of the bootstrap`, back: String.raw`Sample as population → resample n values <em>with replacement</em> (B = 10,000) → recompute statistic → take 2.5 % and 97.5 % quantiles.` },
    { section: 's4', front: String.raw`Fraction left out of a bootstrap resample`, back: String.raw`About 35 %: \( (1-1/n)^n\approx0.35 \) (for n = 12: 0.352).` },
    { section: 's4', front: String.raw`Correct meaning of a 95 % CI`, back: String.raw`The <em>method</em> captures the true value in about 95 of 100 repeated samples. One interval contains it or not. NOT "95 % probability that μ is in this interval".` },
    { section: 's4', front: String.raw`What makes a CI wider or narrower?`, back: String.raw`Higher confidence → wider. More data → narrower (like \( 1/\sqrt n \)); 4× data gives half the width.` },
    { section: 's4', front: String.raw`t interval for the 12 deliveries`, back: String.raw`\( 22.8\pm2.20\cdot10.15/\sqrt{12}=[16.4,29.3] \). Bootstrap mean: [17.9, 28.9]; bootstrap median: [16.0, 27.0].` },
    { section: 's5', front: String.raw`\( H_0 \) and \( H_1 \)`, back: String.raw`\( H_0 \): no effect (presumed innocent). \( H_1 \): there is an effect. Reject \( H_0 \) only if \( p<\alpha \).` },
    { section: 's5', front: String.raw`Five steps of a test`, back: String.raw`Hypotheses → choose α → test statistic → p-value → decide and report effect with its interval. Steps 1–2 before seeing the data.` },
    { section: 's5', front: String.raw`What is a p-value?`, back: String.raw`The probability, if \( H_0 \) is true, of a statistic at least as extreme as observed. Not \( P(H_0) \); a large p does not prove no effect.` },
    { section: 's5', front: String.raw`t statistic`, back: String.raw`Signal / noise: \( t=(\bar x-\mu_0)/(s/\sqrt n) \). Lecture: t = 2.30, df 19, p = 0.033.` },
    { section: 's5', front: String.raw`Type I vs type II error`, back: String.raw`Type I: reject a true \( H_0 \) (false alarm), probability \( \alpha \). Type II: miss a real effect, probability \( \beta \). Power \( =1-\beta \).` },
    { section: 's5', front: String.raw`What raises power?`, back: String.raw`Larger sample, larger true effect, larger α. A stricter α makes β larger.` },
    { section: 's5', front: String.raw`Two-sample (Welch) t-test`, back: String.raw`\( t=(\bar x_1-\bar x_2)/SE_{diff} \). 52.0 vs 45.3 s: \( 6.7/2.29=2.93 \), p = 0.005, CI [2.1, 11.3]. No equal-spread assumption; independent observations.` },
    { section: 's5', front: String.raw`χ² statistic and df`, back: String.raw`\( \chi^2=\sum(O-E)^2/E \). Goodness of fit: df = categories − 1. Table: \( E=\text{row}\times\text{col}/N \), df = (r−1)(c−1). Needs E ≳ 5.` },
    { section: 's5', front: String.raw`The 70 % on-time χ² example`, back: String.raw`Observed 50 / 10, expected 42 / 18: \( \chi^2=64/42+64/18=5.08 \), df 1, p = 0.024: reject.` },
    { section: 's6', front: String.raw`Alert rules in automated profiling`, back: String.raw`Skewed: |skew| > 1; correlated: |r| > 0.8; missing: > 10 %; constant: one distinct value; duplicates: identical rows.` },
    { section: 's6', front: String.raw`The six-point review checklist`, back: String.raw`Data, Preparation, Statistics, Charts, Claims, Repetition. Most disagreements between AI analyses arise in preparation.` },
    { section: 's6', front: String.raw`Does passing the checklist make an analysis correct?`, back: String.raw`No: it makes it auditable. A biased sample stays biased.` }
  ],

  glossary: [
    { term: 'Observation', section: 's1', def: String.raw`One measured case: a row of the data table.` },
    { term: 'Variable', section: 's1', def: String.raw`A property measured on every observation: a column.` },
    { term: 'Population', section: 's1', def: String.raw`All units we want to know about.` },
    { term: 'Sample', section: 's1', def: String.raw`The units we actually observed; their number is \( n \).` },
    { term: 'Parameter', section: 's1', def: String.raw`A number describing the population (\( \mu,\sigma \)).` },
    { term: 'Statistic', section: 's1', def: String.raw`A number computed from the sample (\( \bar x, s \)).` },
    { term: 'Nominal variable', section: 's1', def: String.raw`Categories without an order, e.g. payment method.` },
    { term: 'Ordinal variable', section: 's1', def: String.raw`Categories with an order, e.g. a 1–5 star rating.` },
    { term: 'Histogram', section: 's1', def: String.raw`Bars over equal bins whose height is the count of values in the bin.` },
    { term: 'Skewness', section: 's1', def: String.raw`Asymmetry of a distribution: \( g_1 \) is about 0 if symmetric, positive for a right tail, negative for a left tail.` },
    { term: 'Outlier', section: 's1', def: String.raw`A value far from the rest; first check whether it is an error or a real case.` },
    { term: 'Mean', section: 's1', def: String.raw`The sum of the values divided by their number; sensitive to outliers.` },
    { term: 'Median', section: 's1', def: String.raw`The middle value after sorting (average of the two middle values if n is even); robust.` },
    { term: 'Mode', section: 's1', def: String.raw`The most frequent value; the only centre for nominal data.` },
    { term: 'Variance', section: 's1', def: String.raw`\( s^2 \): the sum of squared deviations divided by \( n-1 \).` },
    { term: 'Standard deviation', section: 's1', def: String.raw`\( s=\sqrt{s^2} \), in the units of the data: the typical distance from the mean.` },
    { term: 'Quartile', section: 's1', def: String.raw`Cut points \( Q_1,Q_2,Q_3 \) dividing the sorted data into four equal parts.` },
    { term: 'Interquartile range (IQR)', section: 's1', def: String.raw`\( Q_3-Q_1 \): the spread of the middle half.` },
    { term: 'Box plot', section: 's1', def: String.raw`Box from \( Q_1 \) to \( Q_3 \), line at the median, whiskers to the last values within 1.5·IQR, flagged points beyond.` },
    { term: 'Percentile', section: 's1', def: String.raw`The value below which a given percentage of the data lies (P90 = 90th percentile).` },
    { term: 'Density', section: 's2', def: String.raw`The curve whose <em>area</em> gives the probability of a continuous variable; its height is not a probability.` },
    { term: 'Normal distribution', section: 's2', def: String.raw`The symmetric bell curve \( N(\mu,\sigma^2) \); \( \mu \) sets the centre, \( \sigma \) the width.` },
    { term: '68–95–99.7 rule', section: 's2', def: String.raw`About 68 %, 95 % and 99.7 % of normal values lie within 1, 2 and 3 SDs of the mean.` },
    { term: 'z-score', section: 's2', def: String.raw`\( z=(x-\mu)/\sigma \): how many SDs a value lies from the mean.` },
    { term: 'Cumulative probability', section: 's2', def: String.raw`\( F(x)=P(X\le x) \), the area to the left of \( x \).` },
    { term: 'Pearson correlation', section: 's3', def: String.raw`\( r=s_{xy}/(s_xs_y) \) in [−1, 1]; measures linear association.` },
    { term: 'Spearman correlation', section: 's3', def: String.raw`\( \rho \): Pearson's r computed on ranks; captures monotone relationships.` },
    { term: 'Confounder', section: 's3', def: String.raw`A third variable that drives both quantities (summer drives ice cream sales and drownings).` },
    { term: "Simpson's paradox", section: 's3', def: String.raw`A comparison that holds within every group reverses in the totals because of the mix of groups.` },
    { term: 'Stratification', section: 's3', def: String.raw`Splitting data by a group variable to compare like with like and reveal a mix effect.` },
    { term: 'Selection bias', section: 's4', def: String.raw`The way a sample is chosen makes it systematically different from the population.` },
    { term: 'Sampling distribution', section: 's4', def: String.raw`The distribution of a statistic over many samples.` },
    { term: 'Standard error', section: 's4', def: String.raw`The SD of the sampling distribution; for the mean \( SE=\sigma/\sqrt n \) (estimated by \( s/\sqrt n \)).` },
    { term: 'Central limit theorem', section: 's4', def: String.raw`The mean of many independent values is approximately normal whatever the data shape.` },
    { term: 'Bootstrap', section: 's4', def: String.raw`Resampling the observed sample with replacement to learn the variability of a statistic (Efron, 1979).` },
    { term: 'Confidence interval', section: 's4', def: String.raw`A range computed by a method that captures the true value in a stated share (e.g. 95 %) of repeated samples.` },
    { term: 'Null hypothesis', section: 's5', def: String.raw`\( H_0 \): no effect; the presumption we try to reject.` },
    { term: 'Alternative hypothesis', section: 's5', def: String.raw`\( H_1 \): there is an effect or difference.` },
    { term: 'Significance level α', section: 's5', def: String.raw`The accepted false-alarm risk, chosen before seeing the data (often 0.05).` },
    { term: 'Test statistic', section: 's5', def: String.raw`A number measuring the signal against the noise, e.g. t or χ².` },
    { term: 'p-value', section: 's5', def: String.raw`If \( H_0 \) were true, the probability of a statistic at least as extreme as observed. Not \( P(H_0) \).` },
    { term: 'Type I error', section: 's5', def: String.raw`Rejecting a true \( H_0 \) (false alarm); probability \( \alpha \).` },
    { term: 'Type II error', section: 's5', def: String.raw`Failing to reject a false \( H_0 \) (missed effect); probability \( \beta \).` },
    { term: 'Power', section: 's5', def: String.raw`\( 1-\beta \): the probability of detecting a real effect.` },
    { term: 'Critical value', section: 's5', def: String.raw`The cut-off of the test statistic beyond which \( H_0 \) is rejected (1.65 one-sided at α = 0.05 for the normal curve).` },
    { term: 'Degrees of freedom', section: 's5', def: String.raw`The number of free values behind a statistic: \( n-1 \) for a one-sample t; categories − 1 for χ² goodness of fit; \( (r-1)(c-1) \) for a table.` },
    { term: "Welch's t-test", section: 's5', def: String.raw`Two-sample t-test that does not assume equal spreads; needs independent observations.` },
    { term: 'Chi-squared test', section: 's5', def: String.raw`Compares observed with expected counts: \( \chi^2=\sum(O-E)^2/E \).` },
    { term: 'Data profiling', section: 's6', def: String.raw`Automated per-column summaries, correlations, missing values and duplicates with alert rules.` }
  ],

  cheats: [
    { title: 'Centre and spread', html: String.raw`
      <ul>
        <li>\( \bar x=\frac1n\sum x_i \); median = middle (average of two if n even).</li>
        <li>\( s^2=\frac{\sum(x_i-\bar x)^2}{n-1} \), \( s=\sqrt{s^2} \).</li>
        <li>\( IQR=Q_3-Q_1 \); fences \( Q_1-1.5IQR \), \( Q_3+1.5IQR \).</li>
        <li>Symmetric: mean, SD. Skewed or outliers: median, IQR.</li>
      </ul>` },
    { title: 'Running numbers', html: String.raw`
      <table class="tbl compact"><tbody>
        <tr><th>12 deliveries</th><td>sum 274, mean 22.8, median 20, s = 10.15</td></tr>
        <tr><th>Quartiles</th><td>16.5, 20, 26; IQR 9.5; fence 40.25</td></tr>
        <tr><th>8 ages</th><td>mean 23.25, median 22.5, Σ(x−x̄)² = 281.5, s² = 40.21, s = 6.34</td></tr>
      </tbody></table>` },
    { title: 'Normal distribution', html: String.raw`
      <ul>
        <li>\( z=(x-\mu)/\sigma \).</li>
        <li>68 % in ±1σ, 95 % in ±2σ, 99.7 % in ±3σ (normal data only).</li>
        <li>Cut-offs: 1.645 one-sided 95 %, 1.96 two-sided 95 %.</li>
        <li>Heights \( N(175,7^2) \): 168–182 (68 %), 161–189 (95 %).</li>
      </ul>` },
    { title: 'Choose the summary', html: String.raw`
      <table class="tbl compact"><thead><tr><th>Data</th><th>Summary</th><th>Chart</th></tr></thead><tbody>
        <tr><td>Categorical</td><td>counts, %</td><td>bar chart</td></tr>
        <tr><td>Symmetric numeric</td><td>mean, SD</td><td>histogram</td></tr>
        <tr><td>Skewed numeric</td><td>median, IQR</td><td>histogram, box plot</td></tr>
        <tr><td>Two numeric</td><td>r or ρ</td><td>scatter plot</td></tr>
      </tbody></table>` },
    { title: 'Correlation', html: String.raw`
      <ul>
        <li>\( r=s_{xy}/(s_xs_y) \in[-1,1] \): linear only.</li>
        <li>ρ = r on ranks: monotone relationships.</li>
        <li>Parabola: r ≈ 0.06 despite strong dependence.</li>
        <li>Correlation ≠ causation (confounders).</li>
      </ul>` },
    { title: "Simpson's paradox", html: String.raw`
      <table class="tbl compact"><thead><tr><th></th><th>A</th><th>B</th></tr></thead><tbody>
        <tr><td>Small</td><td>81/87 = 93 %</td><td>234/270 = 87 %</td></tr>
        <tr><td>Large</td><td>192/263 = 73 %</td><td>55/80 = 69 %</td></tr>
        <tr><td>All</td><td>273/350 = 78 %</td><td>289/350 = 83 %</td></tr>
      </tbody></table><p>Stratify before comparing totals.</p>` },
    { title: 'Honest charts', html: String.raw`
      <ul>
        <li>Bar charts start at zero; dot and line charts may not.</li>
        <li>Bars beat pies for shares; pie only for 2–3 parts.</li>
        <li>Avoid two unrelated y-axes, cherry-picked windows, 3-D.</li>
      </ul>` },
    { title: 'Standard error and CLT', html: String.raw`
      <ul>
        <li>SD = spread of values; SE = spread of a statistic.</li>
        <li>\( SE=\sigma/\sqrt n \) (use \( s/\sqrt n \)).</li>
        <li>4× data → half the SE.</li>
        <li>CLT: sample means ≈ normal; skewed data may need n &gt; 30.</li>
      </ul>` },
    { title: 'Confidence interval', html: String.raw`
      <ul>
        <li>\( \bar x\pm t^*\,s/\sqrt n \) (1.96 for large n).</li>
        <li>12 deliveries: [16.4, 29.3] (t), [17.9, 28.9] (boot mean), [16.0, 27.0] (boot median).</li>
        <li>Correct: the <em>method</em> captures the truth in 95 % of samples.</li>
        <li>Higher level → wider; more data → narrower.</li>
      </ul>` },
    { title: 'Bootstrap recipe', html: String.raw`<pre class="code" data-lang="text">1. observed sample of n values
2. draw n values WITH replacement, B = 10,000 times
3. compute the statistic on each resample
4. 2.5 % and 97.5 % quantiles = 95 % interval</pre><p>About 35 % of values are left out of each resample.</p>` },
    { title: 'Hypothesis test in five steps', html: String.raw`
      <ol>
        <li>H₀ and H₁ (before the data)</li>
        <li>choose α (before the data)</li>
        <li>test statistic</li>
        <li>p-value</li>
        <li>p &lt; α → reject H₀; report effect and CI</li>
      </ol>
      <p>p = P(data this extreme | H₀), not P(H₀).</p>` },
    { title: 'Errors and power', html: String.raw`
      <table class="tbl compact"><tbody>
        <tr><th>Reject true H₀</th><td>type I, prob α</td></tr>
        <tr><th>Keep false H₀</th><td>type II, prob β</td></tr>
        <tr><th>Detect real effect</th><td>power 1 − β</td></tr>
      </tbody></table><p>Power ↑ with n, effect size, α. One-sided 5 % critical value 1.65.</p>` },
    { title: 'Tests: t and χ²', html: String.raw`
      <ul>
        <li>One sample: \( t=(\bar x-\mu_0)/(s/\sqrt n) \), df = n − 1.</li>
        <li>Welch: \( t=(\bar x_1-\bar x_2)/\sqrt{s_1^2/n_1+s_2^2/n_2} \).</li>
        <li>\( \chi^2=\sum(O-E)^2/E \); table E = row × col / N; df = (r−1)(c−1).</li>
        <li>χ² 5 % critical: df1 3.84, df2 5.99, df3 7.81.</li>
        <li>Examples: t = 2.30 (p = 0.033); 6.7/2.29 = 2.93 (p = 0.005); χ² = 5.08 (p = 0.024).</li>
      </ul>` },
    { title: 'AI-assisted EDA review', html: String.raw`
      <ol>
        <li>Data</li><li>Preparation</li><li>Statistics</li><li>Charts</li><li>Claims</li><li>Repetition</li>
      </ol><p>Passing = auditable, not automatically correct.</p>` }
  ]
};
