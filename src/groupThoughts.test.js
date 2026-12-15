import { groupThoughts, describeGroup } from './groupThoughts';

// Build newest-first thoughts from [name, minutesAfterStart] pairs (given oldest-first).
const build = (pairs, start = new Date(2022, 2, 21, 20, 0, 0)) =>
    pairs
        .map(([name, min], i) => ({ _id: String(i), name, time: new Date(start.getTime() + min * 60000).toISOString() }))
        .reverse();

const summary = (groups) => groups.map(g => `${g.count}${g.name}`).reverse();

test('X X Y Y Y X X Z -> 2X 3Y 2X 1Z', () => {
    const pairs = ['X', 'X', 'Y', 'Y', 'Y', 'X', 'X', 'Z'].map((n, i) => [n, i]);
    expect(summary(groupThoughts(build(pairs)))).toEqual(['2X', '3Y', '2X', '1Z']);
});

test('matches names ignoring capitals and spaces', () => {
    const groups = groupThoughts(build([['Keith', 0], ['keith', 1], [' KEI th ', 2], ['Mom', 3]]));
    expect(groups.map(g => g.count).reverse()).toEqual([3, 1]);
});

test('breaks a run after more than an hour between thoughts', () => {
    const groups = groupThoughts(build([['X', 0], ['X', 30], ['X', 91], ['X', 100]]));
    expect(summary(groups)).toEqual(['2X', '2X']);
});

test('exactly an hour apart stays together', () => {
    expect(summary(groupThoughts(build([['X', 0], ['X', 60]])))).toEqual(['2X']);
});

test('breaks a run at midnight', () => {
    const start = new Date(2022, 2, 21, 23, 50, 0);
    expect(summary(groupThoughts(build([['X', 0], ['X', 5], ['X', 15]], start)))).toEqual(['2X', '1X']);
});

test('wording', () => {
    const [one] = groupThoughts(build([['Mom', 0]]));
    expect(describeGroup(one)).toMatch(/^Mom thought about Viviana on \S+ at 8:00 PM$/);
    const [many] = groupThoughts(build([['X', 0], ['X', 26]]));
    expect(describeGroup(many)).toMatch(/^X thought about Viviana 2 times between 8:00 PM and 8:26 PM on \S+$/);
    const [burst] = groupThoughts(build([['X', 0], ['X', 0.2], ['X', 0.5]]));
    expect(describeGroup(burst)).toMatch(/^X thought about Viviana 3 times on \S+ at 8:00 PM$/);
});
