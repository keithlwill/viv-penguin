import { groupThoughts, describeGroup } from './groupThoughts';

const t = (id, name, time) => ({ _id: id, name, time });

test('collapses back-to-back thoughts by the same person', () => {
    const groups = groupThoughts([
        t('5', 'Keith', '2022-03-21T23:05:00Z'),
        t('4', 'Keith', '2022-03-21T23:04:00Z'),
        t('3', 'Keith', '2022-03-21T23:03:00Z'),
        t('2', 'Mom', '2022-03-21T23:02:00Z'),
        t('1', 'Keith', '2022-03-21T23:01:00Z'),
    ]);
    expect(groups.map(g => [g.name, g.count])).toEqual([['Keith', 3], ['Mom', 1], ['Keith', 1]]);
    expect(groups[0].last).toBe('2022-03-21T23:05:00Z');
});

test('wording', () => {
    const one = describeGroup({ name: 'Mom', count: 1, last: '2022-03-21T23:02:00Z' });
    expect(one).toMatch(/^Mom thought about Viviana on .+ at .+$/);
    const many = describeGroup({ name: 'Keith', count: 3, last: '2022-03-21T23:05:00Z' });
    expect(many).toMatch(/^Keith thought about Viviana 3 times · most recently on .+ at .+$/);
});
