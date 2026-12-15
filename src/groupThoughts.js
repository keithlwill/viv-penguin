// A run of thoughts by the same person breaks when someone else thinks about
// Viv in between, when there's more than this long between two of their
// thoughts, or when the date changes.
export const MAX_GAP_MS = 60 * 60 * 1000;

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
            prev.name === t.name &&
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

//   1:  "Keith thought about Viviana on 3/21/2022 at 11:28:39 PM"
//   5:  "Keith thought about Viviana 5 times between 11:02:10 PM and 11:28:39 PM on 3/21/2022"
export function describeGroup(group) {
    const last = new Date(group.last);
    const day = last.toLocaleDateString();
    if (group.count === 1) {
        return `${group.name} thought about Viviana on ${day} at ${last.toLocaleTimeString()}`;
    }
    const first = new Date(group.first);
    return `${group.name} thought about Viviana ${group.count} times between ` +
        `${first.toLocaleTimeString()} and ${last.toLocaleTimeString()} on ${day}`;
}
