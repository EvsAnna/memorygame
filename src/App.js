import './App.css';
import config from "./config";
import React from "react";
import Card from "./components/Card";
import Popup from 'reactjs-popup';

class App extends React.Component {
    constructor() {
        super();
        this.state = {cards: [], clicks: 0, isPopupOpened: false, timer: 0};
    }

    componentDidMount() {
        this.startGame();
    }

    startGame() {
        const oldClick = localStorage.getItem('clicks') ? localStorage.getItem('clicks') : null;
        const oldTimer = localStorage.getItem('timer') ? localStorage.getItem('timer') : null;

        this.setState({
            cards: this.prepareCards(),
            clicks: 0,
            isPopupOpened: false,
            timer: 0,
            oldClick: oldClick,
            oldTimer: oldTimer
        });
        this.interval = this.runningInterval();
    }

    runningInterval() {
        return setInterval(() => {
            this.setState({timer: this.state.timer + 1})
        }, 1000);
    }

    prepareCards() {
        let id = 1;
        return [...config.cards, ...config.cards]
            .sort(() => Math.random() - 0.5)
            .map(item => ({...item, id: id++, isOpened: false, isCompleted: false}));
    }

    choiceCardHandler(openedItem) {
        if (openedItem.isCompleted || this.state.cards.filter(item => item.isOpened).length >= 2) {
            return;
        }

        this.setState({
            cards: this.state.cards.map(item => {
                return item.id === openedItem.id ? {...item, isOpened: true} : item
            })
        }, () => {
            this.processChoosingCards();
        });

        this.setState({clicks: this.state.clicks + 1});
    }

    processChoosingCards() {
        const openedCards = this.state.cards.filter(item => item.isOpened);
        if (openedCards.length === 2) {
            if (openedCards[0].name === openedCards[1].name) {
                this.setState({
                    cards: this.state.cards.map(item => {
                        if (item.id === openedCards[0].id || item.id === openedCards[1].id) {
                            item.isCompleted = true;
                        }
                        item.isOpened = false;
                        return item;
                    })
                }, () => {
                    this.checkForAllCompleted();
                })
            } else {
                setTimeout(() => {
                    this.setState({
                        cards: this.state.cards.map(item => {
                            item.isOpened = false;
                            return item;
                        })
                    })
                }, 1000);
            }
        }
    }

    checkForAllCompleted() {
        if (this.state.cards.every(item => item.isCompleted)) {
            clearInterval(this.interval);
            if (this.state.oldClick && this.state.oldTimer) {
                if (this.state.oldClick > this.state.clicks) {
                    localStorage.setItem('clicks', this.state.clicks);
                    localStorage.setItem('timer', this.state.timer);
                }
            } else {
                localStorage.setItem('clicks', this.state.clicks);
                localStorage.setItem('timer', this.state.timer);
            }


            this.setState({isPopupOpened: true});
        }
    }

    closePopup() {
        this.setState({isPopupOpened: false});
        this.startGame();
    }

    render() {
        const newBestResult = this.state.oldClick > this.state.clicks && this.state.oldClick ?
            (<div className="best-result">
                <p>Вы сделали лучший результат!</p>
                Ваш предыдущий лучший результат: {this.state.oldClick} кликов
            </div>) : null;
        return (
            <div className="App">
                <header className="header">Memory Game</header>
                <div className="game">
                    <div className="score">
                        <div>Нажатий: {this.state.clicks}</div>
                        <div>Время: {this.state.timer}</div>
                    </div>
                    <div className="cards">
                        {
                            this.state.cards.map(item => (
                                <Card item={item} key={item.id} isShowed={item.isOpened || item.isCompleted}
                                      onChoice={this.choiceCardHandler.bind(this)}/>
                            ))
                        }
                    </div>
                </div>

                <Popup open={this.state.isPopupOpened} closeOnDocumentClick
                       onClose={this.closePopup.bind(this)}>
                    <div className="modal">
                        <span className="close" onClick={this.closePopup.bind(this)}>
                            &times;
                        </span>
                        <p>Игра завершена.</p>
                        Ваш результат: {this.state.clicks} кликов!
                        {newBestResult}
                    </div>
                </Popup>
            </div>
        );
    }

}

export default App;
