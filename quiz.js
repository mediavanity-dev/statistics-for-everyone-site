// "Check yourself": two questions at the end of the core pages, each aimed at a common mistake, with the answer explained.
const QUIZ = {
  center: [
    ['Nine people in a town earn $40,000 a year, and one earns $4 million. Which describes a typical person better, the mean or the median?', 'The median, $40,000. The mean is $436,000, pulled up by one person: nine of the ten earn far less than the mean.'],
    ['If a set of numbers has the same mean and median, must its pile be symmetric?', 'No. Symmetric piles have equal mean and median, but an uneven pile can also have them equal. Look at the picture, not only two numbers.']],
  sd: [
    ['Two classes both average 75 on a test. One class has a standard deviation of 3, the other 15. What does that tell you?', 'Scores in the first class sit close to 75; in the second they range widely. The same average can hide very different classes.'],
    ['Can a standard deviation be negative?', 'No. A standard deviation is the square root of an average of squared distances, so it is 0 when every value is the same, and positive otherwise.']],
  se: [
    ['Does asking more people shrink the standard deviation of their answers?', 'No. More people shrink the standard error, how much the average wobbles. The standard deviation, how much people differ, stays about the same.'],
    ['To cut the standard error in half, how many people do you need?', 'Four times as many. The standard error shrinks with the square root of the number of people.']],
  interval: [
    ['A 95% confidence interval runs from 60 to 70. Is there a 95% chance that the true average is between 60 and 70?', 'Not quite. The 95% describes the method: about 95 in 100 intervals built this way include the truth. This one either does or doesn’t. A chance for this one interval needs the Bayesian approach.'],
    ['Do about 95% of single ratings fall inside the interval?', 'No. The interval is about the average, not single people. Single ratings spread much wider; the standard deviation describes them.']],
  pvalue: [
    ['A study reports p = 0.03. Is there a 3% chance that luck alone caused the result?', 'No. The p-value means: if luck alone were at work, a result at least this extreme would happen about 3% of the time. The p-value assumes no real difference; it doesn’t give the chance that there is none.'],
    ['Does p = 0.20 show that there is no difference?', 'No. The data fit no difference, but they may also fit a real difference that the study was too small to detect. The Statistical power page shows why.']],
  power: [
    ['A small study finds no clear difference. Does that show the treatment doesn’t work?', 'No. Small studies often miss real differences, because their power is low. Look at the range of the estimate, not only at whether it passed the cutoff.'],
    ['A small study does find a clear difference. Why might the size of the difference still be too big?', 'Among small studies, mostly the lucky ones pass the cutoff, so the ones that pass tend to overstate the gain.']],
  correlation: [
    ['Ice cream sales and drownings rise and fall together. Does ice cream cause drowning?', 'No. Hot weather raises both. A correlation shows that two things move together, not why.'],
    ['Does a correlation of 0 mean that two things are unrelated?', 'No. A correlation of 0 means there is no straight-line link. A U-shaped link can be strong with a correlation near 0. Try the U-shaped button.']],
  linreg: [
    ['A line predicts weight from height. Can you use it for someone much taller than anyone in the data?', 'Only with care. The line was fitted inside the data. Beyond it, the real pattern may bend away from the line.'],
    ['The line’s slope is 2 pounds per inch. Will growing one inch add 2 pounds to a person?', 'Not necessarily. The slope compares different people on average. It doesn’t say what happens inside one person, and single people sit above and below the line.']],
  rtm: [
    ['The students with the lowest scores get tutoring, and their next scores go up. Did the tutoring work?', 'You can’t tell yet. Very low scores are partly bad luck, so they would rise on average anyway. Compare with similar students who didn’t get tutoring.'],
    ['A player has a record season. Should you predict the same next season?', 'No: predict a little closer to average. A record season usually includes some good luck that won’t repeat.']],
  bayesthm: [
    ['A test is 99% accurate, and 1 in 1,000 people have the disease. You test positive. Is the chance you have it 99%?', 'No, about 9%. Of 100,000 people, 100 have it and 99 of them test positive. Of the 99,900 without it, 1%, or 999, also test positive. 99 ÷ (99 + 999) is about 9%.'],
    ['After that first positive, a second independent test is also positive. What is the chance now?', 'About 91%. The 9% from the first test becomes the starting point for the second, which raises it much further.']],
  sample: [
    ['An online poll gets 50,000 votes. Is it more trustworthy than a random sample of 1,000 people?', 'Usually not. People who choose to vote differ from people who don’t, and more votes don’t fix that. The random sample is usually closer to the truth.'],
    ['How can a random sample of 1,000 people describe a country of 300 million?', 'Accuracy depends on how many people you pick and how you pick them, not on the size of the country, as long as everyone had a fair chance of being picked.']],
  compare: [
    ['Two routes differ by 2 minutes on average, and shuffling the labels often gives gaps that big. What should you conclude?', 'The data can’t tell the routes apart. That doesn’t prove they are the same: more trips might show a small difference.'],
    ['With thousands of trips, a 5-second difference is statistically clear. Should you switch routes?', 'Maybe not. Clear isn’t the same as important. Ask whether 5 seconds matters to you.']],
  distribution: [
    ['Two piles of measurements have the same average. Must they look alike?', 'No. One can be narrow and the other wide, or one can have two humps. The shape shows what the average hides.'],
    ['A single try lands far from the others. Was it a mistake?', 'Not necessarily. Rare values do happen; the shape tells you how rare. Check how the try was made before you drop it.']],
};
