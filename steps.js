// The way in: see something, do something, and only then hear the idea. Kept short on purpose (check.mjs enforces it).
// Each step: say (one line), do (a beat action for the picture), show (how many dots are visible), and either
// one button (next) that says what will happen. Never offer two answers that lead to the same place: a choice must have a consequence.
// Every line must name something visible, every button must say what the dots will do, and the next line must say what just happened (see README).
// The name of the idea comes last too: a word is easier to keep once there's a picture to hang it on.
// The last step states the idea and opens the controls, the links and the fuller text.
const STEPS = {
  distribution: { dot: 'One dot is one measurement', steps: [
    { say: 'Tap Start. Three seconds later, tap Stop.', play: true, hint: 'Welcome to Statistics for Everyone. Every idea here is a picture made of dots, and this first one is made from your own timing.' }, // measure.js runs this one
    { get say() { return me ? `Most of your tries landed near ${me.mean.toFixed(1)} seconds. A distribution shows how often each value happens.` : 'A distribution shows how often each value happens: where values cluster, and how far they spread.'; }, get hint() { return me ? 'Explore these common distributions and compare them to yours.' : 'Explore these common distributions.'; } }] },
  clt: { dot: 'One dot is the average of five ratings', steps: [
    { say: 'Imagine a movie that most people either hate or love.', dot: 'One dot is one person’s rating', do: 0, next: 'Average two people’s ratings', hint: 'Each dot is one person’s rating, from 0 to 100.' },
    { say: 'One low rating and one high rating average out to the middle.', dot: 'Two ratings become one average', do: 0, pair: 'mixed', next: 'Average two similar ratings' },
    { say: 'Two low ratings average low. Two high ratings average high.', dot: 'Two ratings become one average', do: 0, pair: 'same', next: 'Average 1,400 random pairs' },
    { say: 'Now each dot averages two ratings. Mixed pairs land in the middle.', dot: 'One dot is the average of two ratings', do: 1, next: 'Average five ratings per dot', hint: 'A mixed pair is one person who hated the movie and one person who loved it.' },
    { say: 'Each dot averages five ratings. The labels show how many were high.', do: 3, next: 'Average thirty ratings per dot', hint: 'Five people rarely all agree, so few dots are left at the sides.' },
    { say: 'Averages of bigger groups pile up closer to a bell curve, whatever the shape of single values.', do: 5, hint: 'Choose a movie with different ratings. Then move the slider to average more ratings per dot.' }] },
  interval: { dot: 'One row is 40 viewers', steps: [
    { say: 'You want a movie’s average rating, but you can’t ask every viewer.', dot: 'One dot is one viewer’s rating', do: 3, show: 40, view: 'ask', next: 'Average these 40 ratings', hint: 'So you ask 40 viewers. Each dot is one viewer’s rating, from 0 to 100.' },
    { get say() { return `These 40 ratings average ${V.interval.test?.avg}. Most viewers weren’t asked.`; }, dot: 'One dot is one viewer’s rating', show: 40, view: 'avg', get next() { return `Show how far off ${V.interval.test?.avg} could be`; }, hint: 'If you could ask every viewer, the average might be a little higher or lower.' },
    { get say() { return `Such ranges usually catch the true average. Here: between ${V.interval.test?.lo} and ${V.interval.test?.hi}.`; }, dot: 'One dot is one viewer’s rating', show: 40, view: 'bar', next: 'Ask 40 different viewers', get hint() { return `The bar shows the range from ${V.interval.test?.lo} to ${V.interval.test?.hi}. A range like this is called a confidence interval.`; } },
    { say: 'Different viewers gave different ratings, so the average and the bar changed.', show: 80, view: 'two', next: 'Ask 35 groups of 40 viewers' },
    { say: 'This line is the average for all viewers.', next: 'Hide the line', hint: 'The pink bars miss the line. In real life, you would never see the line, and you would have only one bar. These first groups were picked so that a miss shows up; tap “Ask new viewers” for random ones.' },
    { say: 'About 95 in 100 ranges built this way include the true average. Any one range might not.', blind: true, hint: 'Move the slider to make the bars narrower or wider. The line will come back so you can see which bars miss the line.' }] },
  shrink: { dot: 'One dot is one player', steps: [
    { say: 'Each dot is a baseball player, placed by April batting average.', view: 'april', next: 'See how the players do after April', hint: 'Players farther to the right had higher averages.' },
    { say: 'Players higher up hit better after April. Few repeated their April average.', view: 'later', do: 0, next: 'Look at the best April hitters', hint: 'A player on the line hit the same after April as in April. Pink players ended up far from the line.' },
    { get say() { return `April’s best hitters averaged ${V.shrink.test?.april}. After April, the same players averaged ${V.shrink.test?.later}.`; }, view: 'top', do: 0, next: 'Make better predictions', hint: 'A great April is partly skill and partly luck. The skill lasts, but the luck doesn’t.' },
    { say: 'So predict that each player will finish closer to the overall average.', view: 'move', do: 'Use the best amount', next: 'Move every prediction to the average', hint: 'Left to right now shows the prediction for each player. Fewer dots are pink, so fewer predictions are far off.' },
    { say: 'Now every player gets the same prediction. More predictions are far off.', view: 'move', do: 1, next: 'Move the predictions only partway' },
    { say: 'Extreme results are partly luck. Predictions moved partway toward the average are more accurate overall.', do: 'Use the best amount', hint: 'Move the slider to see how far off the predictions are overall.' }] },
  correlation: { dot: 'One dot is one person', steps: [
    { say: 'Taller people are farther right. Spicy food lovers are farther up.', view: 'food', do: 0, next: 'Compare height with weight', hint: 'A person’s height tells you nothing about how much that person likes spicy food.' },
    { say: 'Now heavier people are farther up. Taller people tend to weigh more.', view: 'weight', do: 0.5, next: 'Compare inches with centimeters', hint: 'The line shows the best guess of weight for each height. Most people are near the line, but not on it.' },
    { say: 'A height in inches tells you the height in centimeters exactly.', view: 'cm', do: 1, next: 'Turn these patterns into numbers', hint: 'Now every person is on the line.' },
    { say: 'Correlation is a number from −1 to 1. The number shows how closely two things follow a straight line.', do: 0.5, hint: 'Height and spicy food: 0. Height and weight: about 0.5. Inches and centimeters: 1. Move the slider to see other correlations.' }] },
  simpson: { dot: 'One dot is one typing test', steps: [
    { say: 'Each dot is one typing test. Faster tests are farther right.', view: 'dots', do: 0, next: 'Draw the overall trend', hint: 'Dots farther up are tests with more mistakes.' },
    { say: 'Faster tests have fewer mistakes. So should you type faster?', view: 'trend', do: 0, next: 'See who took each test' },
    { say: 'Only four people took these tests. Each color is one person.', view: 'color', do: 1, next: 'Draw each person’s trend', hint: 'The beginner is slow and makes many mistakes. The expert is fast and makes few mistakes.' },
    { say: 'Combining groups can reverse a trend: a pattern inside every group can flip when the groups are pooled.', do: 1, hint: 'Move the slider to switch between one overall trend and a trend for each person.' }] },
  pca: { dot: 'One dot is one person', steps: [
    { say: 'Each dot is one person, placed by height, arms, and legs.', view: 'cloud', do: 3, next: 'Find the longest direction', hint: 'Height, arm length, and leg length put each dot in 3D space. Dots close together are people with similar bodies.' },
    { say: 'The cloud is longest from small people to big people.', view: 'axis', do: 3, next: 'Flatten the thinnest direction', hint: 'Tall people usually have long arms and long legs, so all three measurements grow together.' },
    { say: 'The thinnest direction is gone. The cloud looks almost the same.', view: 'axis', do: 2, next: 'Keep only the longest direction', get hint() { return `The flat cloud still shows ${V.pca.kept?.(2)}% of the differences between people.`; } },
    { say: 'Keep the directions where people differ most, and a few numbers can replace many.', do: 1, get hint() { return `Here, one number for overall size keeps ${V.pca.kept?.(1)}% of the differences between people.`; } }] },
  bayes: { dot: 'One dot is one possible coin', steps: [
    { say: 'Someone hands you a coin. The coin may not be fair.', view: '0', next: 'Flip the coin once', hint: 'Each dot is one kind of coin you could be holding. For now, every kind is equally likely.' },
    { get say() { const w = V.bayes.test?.h ? ['heads', 'tails'] : ['tails', 'heads']; return `The coin landed on ${w[0]}. So this can’t be an always-${w[1]} coin.`; }, view: '1', next: 'Flip the coin 20 more times', get hint() { return `The dots moved toward coins that land on ${V.bayes.test?.h ? 'heads' : 'tails'} more often.`; } },
    { get say() { return `${V.bayes.test?.h} heads in 21 flips. The dots gather around coins that fit.`; }, view: '21', next: 'Flip the coin 100 more times', get hint() { return `Coins that don’t fit ${V.bayes.test?.h} heads in 21 flips are losing their dots.`; } },
    { say: 'Each flip changes which coins are believable. More flips leave a narrower range of believable coins.', view: '121', hint: 'Keep flipping, or start again with a new coin.' }] },
  mcmc: { dot: 'One dot is one hiker', steps: [
    { say: 'These hikers are lost in fog. They want to find high ground.', do: [0.35, 'Start again'], hold: true, next: 'Take random steps', hint: 'Each dot is one hiker. All the hikers start in the same place.' },
    { say: 'Each hiker tries a random step. Uphill steps are always taken.', do: 0.35, next: 'Try bigger steps', hint: 'Downhill steps are taken only some of the time. The rings show the hidden hill, and the center ring is the highest.' },
    { say: 'With big steps, hikers cross the hill quickly but reject most steps.', do: [2.5, 'Start again'], next: 'Let the hikers keep going', hint: 'Most big steps would lead too far downhill.' },
    { say: 'Random steps that favor more believable values gather where belief is highest, and so reveal its shape.', do: 2.5, hint: 'Statisticians use this method when a shape is too complicated to calculate directly.' }] },
  walk: { dot: 'One line is one walk', steps: [
    { say: 'Flip a coin. Heads, step up. Tails, step down.', do: 12, show: 50, next: 'Add 27 more walks', hint: 'This line shows 12 flips, from left to right.' },
    { say: 'Here are 28 walks. Most end within 7 steps of the start.', do: 12, next: 'Flip 36 more times', hint: 'After 12 flips, the two curves are 7 steps above and 7 steps below the start.' },
    { say: 'You can’t predict one walk. But with four times the flips, most walks get only twice as far.', do: 48, hint: 'Most walks are within 7 steps of the start after 12 flips, and within 14 steps after 48 flips. Heads and tails partly cancel.' }] },
  ou: { dot: 'One line is one room', steps: [
    { say: 'These rooms have no thermostat, so their temperatures drift apart.', do: 0, next: 'Add a weak thermostat', hint: 'Each line is one room’s temperature, from left to right. All the rooms start at 70 degrees.' },
    { say: 'Now a weak thermostat pulls each room back toward 70 degrees.', do: 0.15, next: 'Make the thermostat stronger', hint: 'The temperatures still change at random, but most rooms stay between the two curves.' },
    { say: 'Random changes push values apart. A steady pull back toward the usual level keeps values within a range.', do: 0.5, hint: 'A pull back toward the average is called mean reversion. “Mean” is another word for “average.”' }] },
};
