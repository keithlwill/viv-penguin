import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Modal, Input, List } from 'antd';
import { API_URL } from '../api';

// Searchable list of everyone who has ever thought about Viv.
export default function People({ visible, onClose }) {
    const [query, setQuery] = useState('');
    const [people, setPeople] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!visible) return;
        let cancelled = false;
        setLoading(true);
        const timer = setTimeout(async () => {
            try {
                const res = await axios.get(API_URL + '/people', { params: { q: query } });
                if (!cancelled) setPeople(res.data);
            } catch (e) {
                if (!cancelled) setPeople([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, 250);
        return () => { cancelled = true; clearTimeout(timer); };
    }, [query, visible]);

    return (
        <Modal title="Everyone who has thought about Viv 🐧" visible={visible} onCancel={onClose} footer={null}>
            <Input.Search
                placeholder="Search names"
                allowClear
                value={query}
                onChange={(e) => setQuery(e.target.value)}
            />
            <List
                style={{ marginTop: 12, maxHeight: '50vh', overflowY: 'auto' }}
                loading={loading}
                dataSource={people}
                locale={{ emptyText: query ? 'Nobody by that name 🤔' : 'Nobody yet' }}
                renderItem={(p) => (
                    <List.Item>
                        <List.Item.Meta
                            title={p.name}
                            description={`First: ${new Date(p.first).toLocaleDateString()} · Latest: ${new Date(p.last).toLocaleDateString()}`}
                        />
                        <div>{p.count} {p.count === 1 ? 'time' : 'times'}</div>
                    </List.Item>
                )}
            />
        </Modal>
    );
}
