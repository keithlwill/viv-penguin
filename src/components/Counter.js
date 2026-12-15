import React from 'react';
import axios from 'axios';
import ReactLoading from 'react-loading';
import {Modal, Input, Button} from 'antd';
import 'antd/dist/antd.css';
import Penguin from './Penguin';
import People from './People';
import { API_URL as url } from '../api';
import { groupThoughts, describeGroup } from '../groupThoughts';

const PAGE_SIZE = 50;

class Counter extends React.Component {
    
    state = {
        count: 0,
        loading: true,
        showModal: false,
        name: '',
        thoughts: [],
        hasMore: false,
        loadingMore: false,
        showPeople: false,
        height: 0
    }

    name = null;

    async componentDidMount() {
        this.name = localStorage.getItem('name');
        if (!this.name) {
            this.name = null;
            this.setState({showModal: true});
        }
        else {
            this.setState({name: this.name});
        }

        const res = await this.getCount();
        const thoughts = await this.getThoughts();

        this.setState({
            thoughts: thoughts,
            hasMore: thoughts.length === PAGE_SIZE,
            count: res,
            loading: false,
        });
    }

    getCount = async () => {
        const res = await axios.get(url + '/count')
        .then(res => {
            return res.data;
        })
        .catch(err => {
            return this.state.count;
        });
        return res;
    }

    handleOk = () => {
        this.name = this.state.name
        this.setState({showModal: false});
        localStorage.setItem('name', this.name);
    }

    // One page of thoughts, newest first. Pass the _id of the oldest
    // thought you already have to get the page after it.
    getThoughts = async (before) => {
        const params = { limit: PAGE_SIZE };
        if (before) params.before = before;
        return axios.get(url + '/thoughts', { params })
            .then(res => res.data)
            .catch(err => []);
    }

    loadMore = async () => {
        const { thoughts } = this.state;
        if (!thoughts.length) return;
        this.setState({loadingMore: true});
        const more = await this.getThoughts(thoughts[thoughts.length - 1]._id);
        this.setState({
            thoughts: thoughts.concat(more),
            hasMore: more.length === PAGE_SIZE,
            loadingMore: false,
        });
    }

    update = async () => {
        if (!this.name) {
            this.setState({showModal: true});
            return;
        }
        this.setState({loading: true});
        await axios.post(url + '/count');
        await axios.post(url + '/thoughts', {
            name: this.name
        });
        const res = await this.getCount();
        const thoughts = await this.getThoughts();
        this.setState({thoughts: thoughts, hasMore: thoughts.length === PAGE_SIZE, count: res, loading: false});
    }

    changeName = () => {
        this.name = null;
        this.setState({showModal: true});
    }

     
    render() {
        return(
            <div style = {{height: '100%', width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}} id = 'main'>
                <Penguin width = {140} height = {200}/>
                <div style = {{position: 'absolute', left: 0, top: 0, height: '1vw', width: '1vw', cursor: 'pointer'}}
                    onClick = {this.changeName}
                />
                <div className = 'counter' height = '15vh' width = '15vh'
                    onClick = {this.update}>
                    {!this.state.loading ?
                        (
                            this.state.count
                        ) :
                        (
                            <ReactLoading type='spin' color='blue' height='25%' width='25%'/>
                        )
                    }
                </div>
                <div style = {{margin: 20, background: 'white', padding: 20, borderRadius: 5}}>
                    <Button style = {{marginBottom: 12}} onClick = {() => this.setState({showPeople: true})}>
                        See everyone who has thought about Viv
                    </Button>
                    {groupThoughts(this.state.thoughts).map(group => (
                        <div key = {group.key}>
                            {describeGroup(group)}
                        </div>
                    ))}
                    {this.state.hasMore && (
                        <Button type = 'link' loading = {this.state.loadingMore} onClick = {this.loadMore}>
                            Load more
                        </Button>
                    )}
                </div>
                <People visible = {this.state.showPeople} onClose = {() => this.setState({showPeople: false})} />
                <Modal
                    title="Who are you? 🤨"
                    visible={this.state.showModal}
                    onOk={this.handleOk}
                    onCancel={() => this.setState({showModal: false})}>
                    <Input onChange = {(e) => {
                            this.setState({name: e.target.value});
                        }}
                        value = {this.state.name}
                    >
                    </Input>
                </Modal>
            </div>

        )
    }
}

export default Counter;