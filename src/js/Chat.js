import { loginFormObj } from "./LoginForm";

export class Chat {
    constructor (element) {
        this._element = element;
        this._ws = null;
        this._user = null;
        this._inactivityTimer = null;
        this._inactivityLimit = 60000;
    }

    renderHTML() {
        return `
            <div class="users col-3 border-end border-light p-2">
                <p class="text-center">участники</p>
            </div>
            <div class="chat-block col-9 p-2">
                <div class="chat">
                    <span class="close bg-danger text-white">&cross;</span>
                </div>
                <div class="input-chat d-flex">
                    <input type="text" class="w-100" maxlength="100" placeholder="текст до 100 символов">
                    <button class="btn btn-sm btn-danger send-mess">|></button>
                </div>
            </div>
        `
    }

    bindToDom() {
        this._element.innerHTML = this.renderHTML();
        this._element.style.minHeight='500px';
        this._element.querySelector('.send-mess').addEventListener('click',() => this.sendMess())
        this._element.querySelector('input').addEventListener('keydown',(e) => {
            if (e.key=='Enter') this.sendMess()
        })
        this._ws.addEventListener('message', (event) => this.recieveMess(event));
        this._ws.addEventListener('close', () => this.closeWS());
        this._element.querySelector('.close').addEventListener('click',()=>this.closeWS());
        window.addEventListener('beforeunload', () => this.closeWS());
        window.addEventListener('mousemove',()=> this.resetTimer());
        window.addEventListener('keypress', ()=>this.resetTimer());

    }


    createMesseage(data) {
        const mess = document.createElement('div');
        mess.innerHTML = `
            <pre><span class="text-danger">${data.user.name}</span> \n${data.message}</pre>
        `
        if (data.user.name == this._user.name) {
            mess.classList.add('text-end')
            mess.querySelector('span').innerText='you'
        }
        return mess
    }

    sendMess() {
        this.resetTimer();
        const input = this._element.querySelector('input');
        const chat = this._element.querySelector('.chat');
        if (input.value) {
            const messageObject = {
                        type: 'send',
                        message: input.value,
                        user: {
                            id: this._user.id,
                            name: this._user.name
                        }
                    };
            this._ws.send(JSON.stringify(messageObject));
            input.value='';
        }
    }

    recieveMess(e) {
        this.resetTimer();
        const data = JSON.parse(e.data)
        console.log(data)
        if (Array.isArray(data)) {
            const usersEl = this._element.querySelector('.users');
            usersEl.innerHTML = '<h3 class="text-center text-light">участники</h3>';
            data.forEach(user => {
                const userElement = document.createElement('button');
                if (user.name == this._user.name) {
                    userElement.textContent = `you`;
                    userElement.style.color = 'red';
                } else {
                    userElement.textContent = `${user.name}`;
                }
                userElement.className='btn btn-sm btn-outline-light w-100'
                usersEl.appendChild(userElement);
            })
        }
        if (data.type=='send') {
            const chat = this._element.querySelector('.chat');
            chat.appendChild(this.createMesseage(data));
        }
    }
    
    closeWS() {
        if (this._ws.readyState === WebSocket.OPEN) {
            const messageObject = {
                        type: 'exit',
                        user: {
                            id: this._user.id,
                            name: this._user.name
                        }
                    };
            this._ws.send(JSON.stringify(messageObject));
            this._ws.close();
            this._element.innerHTML='';
            this._element.style.minHeight='';
            this._user = null;
            loginFormObj.bindToDom()
            console.log('Попытка закрыть соединение WebSocket.');
        } else {
            console.log('Соединение уже закрыто или в процессе закрытия.');
        }
    }

    resetTimer() {
        console.log(this._inactivityTimer)
        clearTimeout(this._inactivityTimer); 
         this._inactivityTimer = setTimeout(() => this.closeWS(), this._inactivityLimit);
    }
}


 