import { config } from "./config/config";
import { Chat } from "./Chat";

class LoginForm {
    constructor(element) {
        this._element = element;
        this.userData = null;
    }
    renderHTML() {
        return `
            <form class="login rounded-5 bg-light p-5">
                <div class="input-group has-validation">
                <span class="input-group-text">псевдоним</span>
                <input type="text" name="name" class="form-control" required>
                <div class="invalid-feedback d-none">
                    Выберите другое имя, это занято...
                </div>
                </div>
                <button type="submit" class="btn btn-dark w-100 mt-3">войти</button>
            </form>
        `
    }
    bindToDom() {
        this._element.innerHTML = this.renderHTML();
        this._element.addEventListener('submit',(e)=> this.sumbitForm(e));
    }

    async sumbitForm(e) {
        e.preventDefault();
        const form = this._element.querySelector('.login');
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        const jsonData = JSON.stringify(data);

        try {
            const response = await fetch(`https://${config.serverAddress}/new-user`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: jsonData
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message);
            }

            const responseData = await response.json();
            console.log('Успех:', responseData);
            const root = document.getElementById('root');
            root.className='d-flex border border-light rounded-5 mt-5';
            const chat = new Chat(root);
            // Подключение к вебсокету
            chat._ws = new WebSocket(`wss://${config.serverAddress}`);
            chat._ws.addEventListener('open', (e) => {
                console.log('Соединение с вебсокетом установлено', e);
                chat.bindToDom();
                chat._user = responseData.user
            });

            this._element.innerHTML = '';
        } catch (error) {
            console.error('Ошибка:', error);
            form.name.classList.add('is-invalid');
            form.querySelector('.invalid-feedback').classList.remove('d-none');
        }
    }
    
    
}

export const loginFormObj = new LoginForm(document.getElementById('modal'))