// A run of thoughts by the same person breaks when someone else thinks about
// Viv in between, when there's more than this long between two of their
// thoughts, or when the date changes.
export const MAX_GAP_MS = 60 * 60 * 1000;

const timeOf = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

// "Keith", "keith" and " Kei th " count as the same person.
export const nameKey = (name) => String(name).toLowerCase().replace(/\s+/g, '');

const sameLocalDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

// Collapse back-to-back thoughts from the same person into one row.
//   X X Y Y Y X X Z  ->  2X, 3Y, 2X, 1Z
// `thoughts` is newest-first; each group keeps its newest (`last`) and
// oldest (`first`) time.
export function groupThoughts(thoughts) {
    const groups = [];
    for (const t of thoughts) {
        const prev = groups[groups.length - 1];
        if (
            prev &&
            nameKey(prev.name) === nameKey(t.name) &&
            new Date(prev.first) - new Date(t.time) <= MAX_GAP_MS &&
            sameLocalDay(prev.first, t.time)
        ) {
            prev.count += 1;
            prev.first = t.time;
        } else {
            groups.push({ key: t._id, name: t.name, count: 1, last: t.time, first: t.time });
        }
    }
    return groups;
}

//   1:  "Keith thought about Viviana on 3/21/2022 at 11:28 PM"
//   5:  "Keith thought about Viviana 5 times between 11:02 PM and 11:28 PM on 3/21/2022"
export function describeGroup(group) {
    const last = new Date(group.last);
    const day = last.toLocaleDateString();
    if (group.count === 1) {
        return `${group.name} thought about Viviana on ${day} at ${timeOf(last)}`;
    }
    const from = timeOf(new Date(group.first));
    const to = timeOf(last);
    if (from === to) {
        return `${group.name} thought about Viviana ${group.count} times on ${day} at ${to}`;
    }
    return `${group.name} thought about Viviana ${group.count} times between ${from} and ${to} on ${day}`;
}
