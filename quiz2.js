// "Check yourself" for every other page: two questions each, aimed at a common mistake, with the answer explained.
Object.assign(QUIZ, {
  pct: [
    ['A child is in the 90th percentile for height. Is the child 90% taller than average?', 'No. The child is taller than about 90 of every 100 children the same age. A percentile is a place in line, not an amount.'],
    ['What share of the values sits inside the box of a box plot?', 'About half: the box runs from the 25th to the 75th percentile, so the middle 50% of the values are inside it.']],
  ev: [
    ['A $5 ticket has 1 chance in 1,000 to win $2,000. What is it worth on average?', '$2, because $2,000 ÷ 1,000 = $2. On average each ticket loses $3, even though a few buyers win big.'],
    ['If the expected value of a bet is positive, will you come out ahead the one time you play?', 'Not necessarily. The expected value is the average over many plays. One play can land far from it, in either direction.']],
  lln: [
    ['After five low rolls in a row, is a high roll now more likely?', 'No. The die has no memory. The average settles near 3.5 because the early streak gets swamped by many later rolls, not because it gets paid back.'],
    ['Does the law of large numbers say that the number of sixes gets close to one sixth of the rolls exactly?', 'It says the share gets close. The count of sixes can drift further from n ÷ 6 as you roll more, while the share still settles.']],
  clt: [
    ['Do the single ratings themselves become bell-shaped if you collect enough of them?', 'No. The single ratings keep their own shape. Averages of random groups are what pile up into a bell.'],
    ['Why might averages of 5 values still look uneven?', 'For very uneven values, small groups aren’t enough. The bell appears faster when the values are less uneven or the groups are larger.']],
  cond: [
    ['Most people in the hospital were in a car, not on a motorcycle. Are cars more dangerous?', 'Not from that. You need the chance of being hurt given each vehicle, which uses the number of people riding each, not just the hospital count.'],
    ['Is the chance of rain given a cloudy morning the same as the chance of a cloudy morning given rain?', 'No. Here 60% of cloudy mornings bring rain, but the share of rainy days that began cloudy is a different number, with a different group as its base.']],
  odds: [
    ['Odds of 1 to 4: what is the chance?', '20%. One success for every four failures means one success in five tries.'],
    ['A chance of 75%: what are the odds?', '3 to 1: three successes for every failure.']],
  binom: [
    ['A player makes 70% of free throws. In 10 tries, will they always make 7?', 'No. Seven is the most likely count, but 5, 6, 8 or 9 are common too. Over many games the counts pile up around 7.'],
    ['Ten coin flips all land heads. How unusual is that?', 'About 1 in 1,024, because ½ multiplied ten times is 1 ÷ 1,024. Rare for one person, but common among a thousand people flipping.']],
  poisson: [
    ['Customers arrive at random. Should they come about evenly spaced?', 'No. Random arrivals bunch up and leave long gaps. Even spacing would be a sign of planning, not chance.'],
    ['A shop averages 4 customers an hour. About how much does the hourly count usually vary?', 'For random arrivals the variance equals the average, so the typical swing is about √4 = 2 customers.']],
  heavy: [
    ['Why can a single person move the average wealth of a town but not its average height?', 'Wealth has a heavy tail: one value can be thousands of times the typical one. Heights stay within a narrow range.'],
    ['With heavy-tailed data, is the average of 1,000 values a safe summary?', 'Often not. One giant can still swing it. The median and shares, such as what the top 20% hold, are steadier.']],
  evt: [
    ['What is the chance of at least one “100-year storm” in 100 years?', 'About 63%, because 1 − 0.99¹⁰⁰ ≈ 0.63. A 100-year storm has a 1% chance each year; it is not due once a century.'],
    ['Why fit a separate shape to the wettest day of each year?', 'Drains are built for the worst days, and the worst days follow their own shape. The ordinary bell badly underrates them.']],
  copula: [
    ['Two stocks have the same correlation under two models. Can their chance of crashing together differ?', 'Yes. A copula can make the stocks move together mainly in the extremes, which a single correlation doesn’t show.'],
    ['What does a copula leave out?', 'Each stock’s own behavior. It describes only how the two move together, which is why the ranks are used.']],
  ld: [
    ['Is 70% heads unusual in 10 flips?', 'No, it happens about 17 times in 100. In 100 flips it happens about 4 times in 100,000.'],
    ['What does the rate in large deviations tell you?', 'How fast the chance of an unusual average shrinks as the number of tries grows: roughly by the same factor for every extra batch of tries.']],
  missing: [
    ['Old songs on the radio sound better than new ones. Why might that mislead?', 'Only the old songs that lasted are still played. The dull ones are missing, so the past looks better than it was.'],
    ['Does deleting every row with a missing value always give a fair answer?', 'Only if the missing rows are like the others. If people with high values skip the question, deleting them biases the result.']],
  boot: [
    ['Can the bootstrap fix a survey that asked only lake swimmers?', 'No. It can only learn from the people you asked. A biased sample gives a biased bootstrap.'],
    ['Why pick from your list with repeats allowed?', 'Without repeats you would get the same 40 people every time. Repeats make each pick look like a new survey of the same kind of people.']],
  chisq: [
    ['A fair die rolled 120 times shows 24 sixes. Is it loaded?', 'Probably not. Fair dice often stray by a few from 20 in each number. The chi-square test asks whether all the gaps together are too big for luck.'],
    ['Why is the chi-square test unreliable when some expected counts are tiny?', 'Its rule of thumb needs about 5 or more expected in each box. With smaller counts, the usual cutoffs are off.']],
  anova: [
    ['The four soils give different average heights. Does that prove soil matters?', 'Not by itself. Analysis of variance compares the gaps between soils with how much plants in the same soil differ.'],
    ['If analysis of variance finds a difference, does it say which soil is best?', 'No. It says the soils are not all alike. Finding which ones differ takes follow-up comparisons.']],
  multi: [
    ['Twenty useless vitamins are each tested at the usual 5% cutoff. How likely is at least one false alarm?', 'About 64%, because 1 − 0.95²⁰ ≈ 0.64.'],
    ['How does dividing the cutoff by the number of tests help?', 'Each test then needs stronger evidence, so the chance of any false alarm across all the tests stays near 5%.']],
  mle: [
    ['What does maximum likelihood choose?', 'The guess that makes the data you saw most likely. It doesn’t give the chance that the guess is right.'],
    ['Can maximum likelihood give a poor answer?', 'Yes, if the assumed model is wrong, or the sample is small. It finds the best guess within the model you chose.']],
  shrink: [
    ['A player bats .450 in April. Why predict lower for the season?', 'Part of an amazing April is luck, and luck doesn’t last. Pulling toward the league average predicts better.'],
    ['Does shrinkage pull every player by the same amount?', 'No. Results from few at-bats are pulled more, and results from many are trusted more.']],
  fdr: [
    ['A list of discoveries is made with a 5% false discovery rate. Are exactly 5% of them false?', 'Not exactly. Over many such lists, about 5% of the discoveries are false on average. One list can have more or fewer.'],
    ['How is the false discovery rate different from a cutoff for each test?', 'It controls the share of false finds among the discoveries, not the chance of a false alarm in each test. This keeps more real finds when many tests are run.']],
  empirical: [
    ['Does a staircase from 1,000 people match the true curve only near the average?', 'No. The staircase gets close at every height at once, so a large sample can stand in for everyone.'],
    ['How does the largest gap usually shrink with more people?', 'Like 1 ÷ √n. With four times as many people, the typical largest gap halves.']],
  resid: [
    ['The misses from a straight line form a U shape. What does it mean?', 'The relationship curves. A straight line is the wrong shape for these data.'],
    ['Should residuals add up to about zero for a least-squares line?', 'Yes, when the line has an intercept. Points above and below balance out.']],
  simpson: [
    ['Inside every group the trend goes up, but overall it goes down. Which is right?', 'It depends on the question. For one person typing faster, look within the person; for comparing people, the combined trend answers a different question.'],
    ['What usually causes Simpson’s paradox?', 'A third factor tied to both things, such as skill, that differs between the groups being combined.']],
  multireg: [
    ['Children with bigger feet read faster. What would multiple regression check?', 'Whether foot size still matters among children of the same age. It doesn’t: age drives both.'],
    ['Does adding variables to a regression always make the estimates more trustworthy?', 'No. Adding a result of the outcome, or a shared result of two causes, can distort the estimates.']],
  interact: [
    ['Fertilizer helps a lot with water and not at all without it. How much does fertilizer help?', 'There isn’t one number. The answer depends on the water. That dependence is an interaction.'],
    ['Can a model without an interaction show this?', 'No. It forces the same fertilizer boost at every level of water.']],
  experiment: [
    ['Students who choose a study app score higher. Why isn’t that proof the app works?', 'Students who choose it may already study more. Only assigning the app by chance makes the groups alike.'],
    ['Does random assignment make the two groups identical?', 'No, but alike on average, in things you measured and things you didn’t. Remaining differences are luck, which the statistics allow for.']],
  risk: [
    ['A drug cuts a risk from 2 in 1,000 to 1 in 1,000. Describe the change two ways.', 'Relative: a 50% cut. Absolute: 1 fewer case per 1,000 people, so about 1,000 people take it to prevent one case.'],
    ['Why do headlines prefer relative risk?', 'It sounds bigger. “Halves the risk” can mean a drop from 2% to 1%, or from 40% to 20%.']],
  dag: [
    ['Ice cream sales and sunburns rise together. What should you compare to check for cause?', 'Days with the same temperature. Heat causes both; at a fixed temperature the link almost disappears.'],
    ['Is it always safe to adjust for more variables?', 'No. Adjusting for a shared result of two causes, a collider, can create a link that isn’t there.']],
  logit: [
    ['Why not fit a straight line to pass or fail?', 'A line keeps going and soon predicts chances above 100% or below 0%. An S-curve stays between 0 and 1.'],
    ['In logistic regression, does each extra hour of study add the same amount of chance?', 'No. It adds the same amount to the log odds. The change in chance is largest in the middle and smallest near 0% or 100%.']],
  overfit: [
    ['A curve passes through all 12 days with zero misses. Is it the best model?', 'Probably not. It also fits the luck in those days, so it predicts new days badly.'],
    ['How can you spot overfitting?', 'Test the model on data it didn’t see. A big jump in misses on new data is the sign.']],
  spline: [
    ['What happens if the curve is too bendy?', 'It chases every reading, mistakes included, and shows wiggles that aren’t real.'],
    ['And if it is too stiff?', 'It misses real changes. The right smoothing sits between, and can be chosen by checking against held-back readings.']],
  pca: [
    ['Height, arm length and leg length mostly agree. What does the first principal component capture?', 'Overall size: the direction in which people differ most.'],
    ['Does measuring height in millimeters instead of meters change the components?', 'It can, unless the measurements are rescaled first. Bigger numbers get more weight.']],
  rmt: [
    ['A huge table of pure random numbers gives some large stretch amounts. Do they signal something real?', 'Not if they fall inside the dome’s range. Random numbers alone produce values up to the dome’s edge.'],
    ['When does a value suggest a real signal?', 'When it sits clearly beyond the edge of the dome that pure random numbers would make.']],
  bayes: [
    ['After 3 flips, all heads, are you sure the coin is biased?', 'No. Three heads make biased coins more believable, but many coins, the fair one included, are still quite believable.'],
    ['Does the starting belief matter once there are many flips?', 'Less and less. With lots of data, different reasonable starting beliefs end up close together.']],
  conj: [
    ['A starting belief worth 5 imaginary heads and 5 tails, then 7 heads in 10 real flips. What is the updated guess?', 'About 60%: roughly 12 heads in 20 flips, real and imaginary together.'],
    ['Why does a strong starting belief move less?', 'A strong starting belief counts like many imaginary flips already seen, so a few real flips change the answer only a little.']],
  hier: [
    ['A new restaurant has 95 from 3 reviews. Why might a hierarchical model rate it lower?', 'Three reviews are mostly luck, so its estimate borrows from what restaurants usually score.'],
    ['Does a restaurant with 160 reviews borrow much?', 'Very little. Its own reviews already pin its score down.']],
  mcmc: [
    ['Why does the hiker sometimes step downhill?', 'So the hiker can explore the whole shape, spending time in each place in proportion to the shape’s height, instead of getting stuck on one peak.'],
    ['Are the first steps a good picture of the shape?', 'Usually not. The early steps still remember the starting point, so they are often thrown away.']],
  hmc: [
    ['Why do the marbles travel farther than random steps?', 'They follow the slope of the shape, carrying momentum, so each move can cross a long stretch and still land in a likely place.'],
    ['What does this method need that random steps don’t?', 'The slope of the shape everywhere, and tuning of the step size and path length.']],
  vi: [
    ['What does variational inference give up?', 'The exact shape. It finds the closest simple shape, which is much faster to work with.'],
    ['Which mistake is common?', 'The simple shape often comes out too narrow, so it can look more certain than it should.']],
  gp: [
    ['Why is the band narrow at the readings and wide between them?', 'All the possible curves pass near the readings, but far from them they spread out. Wide means unsure.'],
    ['What decides how wiggly the curves are?', 'The chosen kind of curve and its length setting: how far apart two times can be and still have similar temperatures.']],
  dp: [
    ['Who decides how many tables there will be?', 'Nobody in advance. The arrivals and the willingness to start new tables decide, so the data can decide how many groups there are.'],
    ['Why do the big tables keep growing?', 'Each new guest picks a table in proportion to the table’s size, so popular tables attract more guests.']],
  walk: [
    ['After 100 coin-flip steps, how far from the start is a walk typically?', 'About 10 steps, because the typical distance grows like the square root of the number of steps.'],
    ['Does a walk that has drifted far tend to come back?', 'No. Each step is a fresh coin flip. The walk is as likely to go farther as to come back.']],
  markov: [
    ['Every town starts sunny. After many days, does that start still matter?', 'No. The shares of sunny, cloudy and rainy towns settle at the same levels, whatever the start.'],
    ['Does settling mean each town’s weather stops changing?', 'No. Each town keeps changing; only the shares across many towns stay steady.']],
  acf: [
    ['200 daily readings that closely follow yesterday: how much information is that?', 'Much less than 200 separate readings. Here they are worth about 22, because neighbors repeat each other.'],
    ['What does an autocorrelation near zero at one week mean?', 'Knowing today tells you little about a week from now.']],
  survival: [
    ['Some bulbs were taken out while still working. Should you drop them from the study?', 'No. They lasted at least until they were taken out, which is useful. Dropping them makes bulbs look shorter-lived.'],
    ['Can you count a removed bulb as burned out at that moment?', 'No. Counting the bulb as burned out makes bulbs look worse. A survival curve keeps the bulb in the count until the bulb is removed, then stops counting it.']],
  season: [
    ['Sales are higher in July than in January. Is the shop growing?', 'Not necessarily. Compare July with last July, or take out the usual amount for each time of year first.'],
    ['What is left after removing the trend and the season?', 'The leftovers: luck and surprises. Patterns in them mean something was missed.']],
  forecast: [
    ['Why does the range get wider further ahead?', 'Each day adds its own surprises, and they pile up.'],
    ['Does a 90% range promise the lake will stay inside it?', 'No. About 9 in 10 futures stay inside if the model is right; one in ten won’t, and a model can miss new kinds of surprises.']],
  change: [
    ['The running total turns sharply at one bag. Did the machine certainly change there?', 'Not certainly. Luck alone makes a small turn. The turn is evidence when it is bigger than luck usually makes.'],
    ['Why use a running total instead of looking at single bags?', 'A small shift hides among bags that always differ. The running total adds up the small shift until it shows.']],
  ou: [
    ['Without a pull back, what happens to a random temperature over a long time?', 'It can drift far away, like a random walk.'],
    ['With a strong pull back, how does the temperature behave?', 'It stays near the usual level and forgets old swings quickly.']],
  hmm: [
    ['Does a single 6 show the loaded die is in use?', 'No. Fair dice roll sixes too. Many sixes close together are the clue.'],
    ['What does the model need to know?', 'How often the dealer switches, and how each die behaves. Then it can weigh every roll in context.']],
  kalman: [
    ['Why not trust only the GPS readings?', 'They jump around. Combining them with where your speed predicts you are smooths out the jumps.'],
    ['When does the filter trust the readings more?', 'When the readings are precise compared with how unpredictable the movement is.']],
  mart: [
    ['Doubling after each loss usually ends a little ahead. Why isn’t it a winning system?', 'A rare long losing streak wipes out a player. On average, the small wins and the rare disasters cancel exactly.'],
    ['Starting at $1, how much is lost after 10 losses in a row?', '$1,023, and the next bet would be $1,024.']],
  sde: [
    ['Why does a random path’s length keep growing as you look more often?', 'Each closer look finds new wiggles inside the old ones, so it never smooths into a line.'],
    ['What stays steady as you look more often?', 'The sum of squared steps: it settles near the elapsed time.']],
  vario: [
    ['What does the flat part of a variogram mean?', 'Beyond that distance, places are no more alike than places chosen at random.'],
    ['Why look at many pairs of places?', 'One pair is mostly luck. Averaging many pairs at each distance shows the pattern.']],
  ripley: [
    ['Why not use one distance to decide whether trees cluster?', 'A pattern can be clumped at one distance and even at another. Ripley’s K checks every distance.'],
    ['Why do the edges matter?', 'Circles near the edge reach outside the area, where trees aren’t counted, so the counts read low unless corrected.']],
  spreg: [
    ['The misses of a price model are high in whole neighborhoods. What does that suggest?', 'Something about location matters that the model left out.'],
    ['Why can ignoring this mislead?', 'Linked misses make the model look more certain than it is, and can shift its estimates.']],
  gwr: [
    ['Why fit a separate line around each place?', 'The value of a square foot can differ across the city. One line would hide that.'],
    ['What is the risk with few houses near a place?', 'The local line swings by luck, so it may show differences that aren’t real.']],
  cox: [
    ['Wildflowers grow in clumps. Must they attract each other?', 'No. A hidden factor such as wet soil can make some places likelier, so flowers clump there.'],
    ['What are the two kinds of chance in a Cox process?', 'A random hidden surface, and then random flowers scattered with more where that surface is high.']],
  neigh: [
    ['Why does the choice of neighbors matter?', 'Every map statistic built on neighbors changes with it. Touching, nearest four or within a distance can give different answers.'],
    ['Is one rule always right?', 'No. Pick the rule that matches how places affect each other in your question.']],
  classes: [
    ['The same income data can look poor or rich on a map. How?', 'Moving where the color changes happen changes which counties fall in each color.'],
    ['What helps a reader judge a choropleth map?', 'A legend with the breaks, and a look at the number line of values behind the colors.']],
  moran: [
    ['Moran’s I is near 1. What does that mean?', 'Neighbors are very alike: high values sit next to high values.'],
    ['What does a negative value mean?', 'Neighbors tend to be different, like a checkerboard.']],
  local: [
    ['One block has high flu. Is it a hot spot?', 'Not by itself. A hot spot is a high block surrounded by high blocks, which luck rarely makes.'],
    ['Why use a strict cutoff?', 'Many blocks are tested at once, so a usual cutoff would mark many hot spots by luck.']],
  maup: [
    ['Can redrawing district lines change who wins, with every vote the same?', 'Yes. Here the cat wins 0, 2 or 3 of 5 districts with the same 40% of votes.'],
    ['Does using more, smaller districts remove the problem?', 'The answer changes, but the problem stays. With 20 districts the cat wins 8, close to the cat’s share of the votes, but the count still depends on the lines.']],
  ecol: [
    ['Towns that drink more coffee sleep more. Do coffee drinkers sleep more?', 'Not necessarily. Within every town here, people who drink more coffee sleep less.'],
    ['What can town averages tell you safely?', 'Facts about towns. Conclusions about individuals need data on individuals.']],
  small: [
    ['Why are small counties at both the top and bottom of illness rankings?', 'With few people, one or two cases swing the rate a lot, by luck.'],
    ['How should you compare a small county’s rate?', 'Against the range luck allows for its population, such as funnel limits.']],
  dmap: [
    ['Why borrow from neighboring counties?', 'Small counties’ raw rates are mostly luck, and neighbors usually have similar risk.'],
    ['What goes wrong with too much borrowing?', 'Every county looks the same and real differences disappear.']],
  scan: [
    ['A search finds the worst circle on a map. Is it an outbreak?', 'Not yet. Searching always finds a worst circle. Compare it with the worst circles found on shuffled maps.'],
    ['How often would a town with no outbreak look this alarming?', 'At the usual 5% cutoff, about 5 times in 100.']],
  aniso: [
    ['Two places are 10 miles apart. Is that enough to say how alike they are?', 'Not when direction matters. Along the wind they may be alike, and across it very different.'],
    ['What does an anisotropic variogram add?', 'A different reach for each direction.']],
  krige: [
    ['Where is a kriging guess least sure?', 'Far from every gauge. A new gauge helps most there.'],
    ['Does kriging always guess between the nearby readings?', 'Mostly, because its weights add up to 1. They can include small negative weights, though, so the guess can step slightly outside.']],
  ess: [
    ['100 thermometers close together: are they worth 100 separate readings?', 'No. Nearby ones repeat each other, so they are worth far fewer separate readings, about 11 on the page.'],
    ['What happens to the standard error if you ignore this?', 'It comes out too small, so you seem surer than you are.']],
  st: [
    ['Every week has the same number of cases. Can there still be an outbreak?', 'Yes. Cases close together in both place and time are the sign, even when weekly totals stay flat.'],
    ['How is the expected number of close pairs found?', 'By assuming place and time are unrelated: pairs close in place and in time then happen only by chance.']],
  points: [
    ['Random trees leave some clumps. Do clumps mean the trees attract each other?', 'Not by themselves. Chance makes clumps too. Compare with what chance usually makes.'],
    ['A ratio of 1.5 between the seen and chance spacing means what?', 'The trees are farther apart than chance: something keeps them apart.']],
  density: [
    ['What changes when “nearby” means 12 blocks instead of 1?', 'Separate hot spots blur together. A short distance shows every small bump, including luck.'],
    ['Why can spots at the map’s edge look quiet?', 'Part of their neighborhood lies off the map, where no orders are counted.']],
});
Object.assign(QUIZ, {
  datatypes: [
    ['Survey answers are coded 1 for coffee, 2 for tea and 3 for juice. Does an average of 1.8 mean anything?', 'No. The numbers are only labels. Count each drink instead, and show the counts as bars.'],
    ['Why not join bars for drinks with a line?', 'A line claims an order and values in between. Drinks have neither, so the line’s ups and downs mean nothing.']],
  peek: [
    ['A study stops as soon as p drops below 0.05. Is the false alarm rate still 5%?', 'No. Every look is another chance for luck. With 20 looks it is about 25%.'],
    ['How can a study look at its data early and stay honest?', 'Plan the looks in advance and use a stricter cutoff at each one, as group sequential designs do.']],
  effect: [
    ['A pill adds 3 minutes of sleep, with p below 0.001. Is it a useful pill?', 'Probably not. The small p-value says the difference is unlikely to be luck, not that 3 minutes matters.'],
    ['A study of 10 people per group finds a 45-minute gain, with p = 0.09. Does the pill do nothing?', 'Not shown. The gain would matter, but the study is too small to tell it from luck. A bigger study is needed.']],
  collider: [
    ['Among famous actors, the most talented seem less good-looking. Why might that be misleading?', 'Fame needs talent or looks. Picking only famous people creates a link between the two, even if there is none overall.'],
    ['Should you adjust for every variable you have?', 'No. Adjusting for a shared result of the two things you compare can create a false link.']],
  sens: [
    ['A test has 90% sensitivity. If you test positive, is there a 90% chance you are sick?', 'No. Sensitivity is the share of sick people who test positive. The chance that a positive person is sick also depends on how common the illness is.'],
    ['What happens when you lower the cutoff?', 'More sick people are caught, so sensitivity rises, but more healthy people test positive, so specificity falls.']],
  cv: [
    ['A model fits its training data almost perfectly. Is that good news?', 'Not by itself. Check it on data it hasn’t seen. A big jump in misses there means it learned the luck.'],
    ['Why rotate the test days in cross-validation?', 'One test set can be lucky or unlucky. Letting every day take a turn gives a steadier estimate of the miss on new data.']],
  meta: [
    ['Twenty published studies all find a gain. Is the treatment surely useful?', 'Not surely. Studies that found nothing may never have been published. Check registries and look for a missing corner in the funnel.'],
    ['Why do big studies get more weight when combining?', 'Their estimates wobble less, so they carry more information about the true gain.']],
  measure: [
    ['Hours of study are self-reported with random errors. What happens to the link with scores?', 'It looks weaker than it is: the correlation and the slope both shrink.'],
    ['Do random errors in the scores, instead of the hours, flatten the line?', 'No. They widen the scatter but leave the slope unbiased on average. The correlation still shrinks.']],
});
Object.assign(QUIZ, {
  cluster: [
    ['k-means splits your customers into five groups. Does that prove there are five types?', 'No. k-means returns as many groups as you ask for, even from data with no groups. Look for a sharp bend in the distances, and check that the groups come back in new data.'],
    ['One measurement is in dollars and another in visits. Does the choice of units matter to k-means?', 'Yes. k-means measures plain distance, so the measurement with the bigger numbers dominates. Put the measurements on comparable scales first.']],
  rank: [
    ['One value in a group is enormous. Why might a test of averages miss a real difference?', 'The enormous value drags its group’s average and widens the spread, so the averages look alike. A rank test only sees that the value is last.'],
    ['Does a rank test compare the two medians?', 'Not exactly. A rank test asks whether values from one group tend to come out ahead of the other’s. Only when the two shapes match does that become a statement about medians.']],
  did: [
    ['A city opens bike lanes and cycling rises by 30 a day. Did the lanes add 30?', 'Not necessarily. Cycling may have grown everywhere. Subtract the growth in a similar place without new lanes.'],
    ['What must be true for difference in differences to work?', 'Without the change, both places would have moved alike. Check that they moved together in the time before.']],
  poisreg: [
    ['A straight line fit to crash counts predicts fewer than zero crashes on quiet corners. What went wrong?', 'Counts can’t go below zero, and they grow by multiplying. A Poisson model fits the logarithm of the average, so its curve stays above zero.'],
    ['A Poisson model gives a rate ratio of 1.21 per 1,000 cars. What does that mean?', 'Each extra 1,000 cars a day multiplies the average number of crashes by 1.21, an increase of 21%.']],
  lasso: [
    ['How do ridge and lasso differ?', 'Both pull weights toward zero. Ridge never reaches zero; lasso sets the weakest weights to exactly zero, so the model keeps fewer measurements.'],
    ['How is the strength of the penalty chosen?', 'By testing each strength on data the model hasn’t seen, usually with cross-validation, and keeping the one with the smallest miss.']],
});
