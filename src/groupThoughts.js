// Collapse back-to-back thoughts from the same person into one row.
// `thoughts` is newest-first; each group keeps its newest time (`last`)
// and the _id of its oldest thought (used as the paging cursor).
export function groupThoughts(thoughts) {
    const groups = [];
    for (const t of thoughts) {
        const prev = groups[groups.length - 1];
        if (prev && prev.name === t.name) {
            prev.count += 1;
            prev.first = t.time;
        } else {
            groups.push({ key: t._id, name: t.name, count: 1, last: t.time, first: t.time });
        }
    }
    return groups;
}

export function describeGroup(group) {
    const d = new Date(group.last);
    const when = `on ${d.toLocaleDateString()} at ${d.toLocaleTimeString()}`;
    if (group.count === 1) {
        return `${group.name} thought about Viviana ${when}`;
    }
    return `${group.name} thought about Viviana ${group.count} times · most recently ${when}`;
}
