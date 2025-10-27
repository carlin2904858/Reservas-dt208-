
class ReservaSystem {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    
    init() {
        this.initializeDatabase();
        this.bindEvents();
        this.checkSession();
        this.setTodayDate();
    }

  
    initializeDatabase() {
        if (!localStorage.getItem('rs_users')) {
            const defaultUsers = [
                {
                    id: '1',
                    nome: 'Administrador',
                    email: 'admin@exemplo.com',
                    senha: 'Senha123!',
                    papel: 'admin'
                },
                {
                    id: '2',
                    nome: 'Coordenação',
                    email: 'coord@exemplo.com',
                    senha: 'Senha123!',
                    papel: 'coordenacao'
                },
                {
                    id: '3',
                    nome: 'Professor Um',
                    email: 'prof1@exemplo.com',
                    senha: 'Senha123!',
                    papel: 'professor'
                }
            ];
            localStorage.setItem('rs_users', JSON.stringify(defaultUsers));
        }

        if (!localStorage.getItem('rs_reservas')) {
            localStorage.setItem('rs_reservas', JSON.stringify([]));
        }
    }

    
    bindEvents() {
        
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });

        
        document.getElementById('menuToggle').addEventListener('click', () => {
            this.toggleMenu();
        });

        
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        
        document.getElementById('loginThemeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.navigateTo(e.target.dataset.view);
                this.closeMenu(); 
            });
        });

        
        document.getElementById('reservaForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleNewReserva();
        });

        
        document.getElementById('searchReservas')?.addEventListener('input', (e) => {
            this.filterReservas(e.target.value);
        });

        document.getElementById('searchUsuarios')?.addEventListener('input', (e) => {
            this.filterUsuarios(e.target.value);
        });

        
        document.getElementById('consultarBtn')?.addEventListener('click', () => {
            this.consultarDisponibilidade();
        });

        
        document.querySelectorAll('.modal-close, .modal-cancel').forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeModal();
            });
        });

        
        document.getElementById('addUserBtn')?.addEventListener('click', () => {
            this.openUserModal();
        });

        
        document.getElementById('userForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleUserSave();
        });

        
        document.getElementById('editReservaForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleEditReserva();
        });

      
        document.getElementById('exportReservas')?.addEventListener('click', () => {
            this.exportReservasCSV();
        });

        
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        });

  
        document.addEventListener('click', (e) => {
            const nav = document.getElementById('mainNav');
            const menuToggle = document.getElementById('menuToggle');
            
            if (nav && nav.classList.contains('open') && 
                !nav.contains(e.target) && 
                !menuToggle.contains(e.target)) {
                this.closeMenu();
            }
        });
    }

    
    toggleMenu() {
        const nav = document.getElementById('mainNav');
        const menuToggle = document.getElementById('menuToggle');
        
        nav.classList.toggle('open');
        menuToggle.classList.toggle('active');
    }

    closeMenu() {
        const nav = document.getElementById('mainNav');
        const menuToggle = document.getElementById('menuToggle');
        
        nav.classList.remove('open');
        menuToggle.classList.remove('active');
    }

    
    toggleTheme() {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('rs_theme', isDark ? 'dark' : 'light');
        
        this.showToast(
            isDark ? 'Tema escuro ativado!' : 'Tema claro ativado!', 
            'success'
        );
    }

    
    checkSession() {
        const session = localStorage.getItem('rs_session');
        if (session) {
            this.currentUser = JSON.parse(session);
            this.showApp();
        } else {
            this.showLogin();
        }
        
        
        const savedTheme = localStorage.getItem('rs_theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
        }
    }

    
    setTodayDate() {
        const today = new Date().toISOString().split('T')[0];
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];
        
        document.getElementById('reservaData').setAttribute('min', tomorrowStr);
        document.getElementById('consultaData').value = today;
    }

    
    handleLogin() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        const users = JSON.parse(localStorage.getItem('rs_users') || '[]');
        const user = users.find(u => u.email === email && u.senha === password);

        if (user) {
            this.currentUser = user;
            localStorage.setItem('rs_session', JSON.stringify(user));
            this.showApp();
            this.showToast('Login realizado com sucesso!', 'success');
        } else {
            this.showToast('Email ou senha incorretos!', 'error');
        }
    }

    handleLogout() {
        localStorage.removeItem('rs_session');
        this.currentUser = null;
        this.showLogin();
        this.showToast('Logout realizado com sucesso!', 'success');
    }

    
    showLogin() {
        document.getElementById('loginScreen').classList.add('active');
        document.getElementById('appScreen').classList.remove('active');
    }

    showApp() {
        document.getElementById('loginScreen').classList.remove('active');
        document.getElementById('appScreen').classList.add('active');
        document.getElementById('userName').textContent = this.currentUser.nome;
        this.updateUserInterface();
        this.navigateTo('dashboard');
    }

    updateUserInterface() {
        const isAdmin = this.currentUser.papel === 'admin';
        const isCoord = this.currentUser.papel === 'coordenacao';
        
        
        document.querySelectorAll('.admin-only').forEach(el => {
            if (isAdmin) {
                el.classList.add('show');
            } else {
                el.classList.remove('show');
            }
        });

        
        if (isCoord) {
            const usersNav = document.querySelector('[data-view="usuarios"]');
            if (usersNav) usersNav.style.display = 'flex';
        }
    }

    navigateTo(viewId) {
        
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${viewId}"]`)?.classList.add('active');

        
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        document.getElementById(viewId)?.classList.add('active');

        
        switch(viewId) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'minhas-reservas':
                this.loadReservas();
                break;
            case 'usuarios':
                this.loadUsuarios();
                break;
            case 'disponibilidade':
                this.consultarDisponibilidade();
                break;
        }
    }

    
    loadDashboard() {
        const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
        const users = JSON.parse(localStorage.getItem('rs_users') || '[]');
        const today = new Date().toISOString().split('T')[0];

        
        const myReservations = reservas.filter(r => r.professorId === this.currentUser.id && r.status === 'ativa');
        const todayReservations = reservas.filter(r => r.data === today && r.status === 'ativa');

        document.getElementById('myReservationsCount').textContent = myReservations.length;
        document.getElementById('todayReservationsCount').textContent = todayReservations.length;
        
        if (this.currentUser.papel === 'admin') {
            document.getElementById('totalUsersCount').textContent = users.length;
            document.getElementById('totalReservationsCount').textContent = reservas.filter(r => r.status === 'ativa').length;
        }

        
        this.loadUpcomingReservations();
    }

    loadUpcomingReservations() {
        const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
        const users = JSON.parse(localStorage.getItem('rs_users') || '[]');
        const today = new Date();
        
        let userReservations = reservas;
        
        
        if (this.currentUser.papel !== 'admin') {
            userReservations = reservas.filter(r => r.professorId === this.currentUser.id);
        }

        const upcoming = userReservations
            .filter(r => {
                const reservaDate = new Date(r.data);
                return reservaDate >= today && r.status === 'ativa';
            })
            .sort((a, b) => new Date(a.data) - new Date(b.data))
            .slice(0, 5);

        const container = document.getElementById('upcomingReservations');
        
        if (upcoming.length === 0) {
            container.innerHTML = '<p class="text-gray-500">Nenhuma reserva próxima</p>';
            return;
        }

        container.innerHTML = upcoming.map(reserva => {
            const professor = users.find(u => u.id === reserva.professorId);
            const dataFormatada = new Date(reserva.data).toLocaleDateString('pt-BR');
            
            return `
                <div class="reservation-item">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <strong>${reserva.equipamento}</strong><br>
                            <span>${professor?.nome || 'Professor'} - ${dataFormatada} - ${reserva.horario}</span>
                        </div>
                        <span class="status-badge status-ativa">Ativa</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    
    handleNewReserva() {
        const formData = new FormData(document.getElementById('reservaForm'));
        const data = formData.get('data');
        const horario = formData.get('horario');
        const equipamento = formData.get('equipamento');
        const observacoes = formData.get('observacoes');

        
        const hoje = new Date();
        const dataReserva = new Date(data);
        
        if (dataReserva <= hoje) {
            this.showToast('A data deve ser no futuro!', 'error');
            return;
        }

      
        if (this.checkConflict(data, horario, equipamento)) {
            this.showToast('Este equipamento já está reservado para este horário!', 'error');
            return;
        }

      
        const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
        const novaReserva = {
            id: Date.now().toString(),
            professorId: this.currentUser.id,
            data: data,
            horario: horario,
            equipamento: equipamento,
            observacoes: observacoes,
            status: 'ativa',
            criadaEm: new Date().toISOString()
        };

        reservas.push(novaReserva);
        localStorage.setItem('rs_reservas', JSON.stringify(reservas));

        this.showToast('Reserva criada com sucesso!', 'success');
        document.getElementById('reservaForm').reset();
        this.setTodayDate();
    }

    checkConflict(data, horario, equipamento, excludeId = null) {
        const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
        return reservas.some(r => 
            r.data === data && 
            r.horario === horario && 
            r.equipamento === equipamento && 
            r.status === 'ativa' &&
            r.id !== excludeId
        );
    }

    loadReservas() {
        const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
        const users = JSON.parse(localStorage.getItem('rs_users') || '[]');

        let filteredReservas = reservas;
        
        
        if (this.currentUser.papel !== 'admin') {
            filteredReservas = reservas.filter(r => r.professorId === this.currentUser.id);
        }

        this.renderReservasTable(filteredReservas, users);
    }

    renderReservasTable(reservas, users) {
        const tbody = document.getElementById('reservasTableBody');
        
        if (reservas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem;">Nenhuma reserva encontrada</td></tr>';
            return;
        }

        tbody.innerHTML = reservas
            .sort((a, b) => new Date(b.data) - new Date(a.data))
            .map(reserva => {
                const professor = users.find(u => u.id === reserva.professorId);
                const dataFormatada = new Date(reserva.data).toLocaleDateString('pt-BR');
                const canEdit = this.currentUser.papel === 'admin' || reserva.professorId === this.currentUser.id;
                
                return `
                    <tr>
                        <td>${professor?.nome || 'Professor'}</td>
                        <td>${dataFormatada}</td>
                        <td>${reserva.horario}</td>
                        <td>${reserva.equipamento}</td>
                        <td><span class="status-badge status-${reserva.status}">${this.formatStatus(reserva.status)}</span></td>
                        <td>
                            <div class="action-buttons">
                                ${canEdit && reserva.status === 'ativa' ? `
                                    <button class="btn btn-secondary btn-small" onclick="reservaSystem.editReserva('${reserva.id}')">Editar</button>
                                    <button class="btn btn-danger btn-small" onclick="reservaSystem.cancelReserva('${reserva.id}')">Cancelar</button>
                                ` : ''}
                                ${this.currentUser.papel === 'admin' ? `
                                    <button class="btn btn-danger btn-small" onclick="reservaSystem.deleteReserva('${reserva.id}')">Excluir</button>
                                ` : ''}
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
    }

    formatStatus(status) {
        const statusMap = {
            'ativa': 'Ativa',
            'cancelada': 'Cancelada'
        };
        return statusMap[status] || status;
    }

    filterReservas(searchTerm) {
        const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
        const users = JSON.parse(localStorage.getItem('rs_users') || '[]');

        let filteredReservas = reservas;
        
        if (this.currentUser.papel !== 'admin') {
            filteredReservas = reservas.filter(r => r.professorId === this.currentUser.id);
        }

        if (searchTerm) {
            filteredReservas = filteredReservas.filter(reserva => {
                const professor = users.find(u => u.id === reserva.professorId);
                const searchFields = [
                    professor?.nome || '',
                    reserva.equipamento,
                    reserva.data,
                    reserva.horario
                ].join(' ').toLowerCase();
                
                return searchFields.includes(searchTerm.toLowerCase());
            });
        }

        this.renderReservasTable(filteredReservas, users);
    }

    editReserva(id) {
        const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
        const reserva = reservas.find(r => r.id === id);
        
        if (!reserva) return;

      
        document.getElementById('editReservaId').value = reserva.id;
        document.getElementById('editReservaData').value = reserva.data;
        document.getElementById('editReservaHorario').value = reserva.horario;
        document.getElementById('editReservaEquipamento').value = reserva.equipamento;
        document.getElementById('editReservaObservacoes').value = reserva.observacoes || '';

        this.openModal('reservaModal');
    }

    handleEditReserva() {
        const formData = new FormData(document.getElementById('editReservaForm'));
        const id = document.getElementById('editReservaId').value;
        const data = formData.get('data');
        const horario = formData.get('horario');
        const equipamento = formData.get('equipamento');
        const observacoes = formData.get('observacoes');

        
        const hoje = new Date();
        const dataReserva = new Date(data);
        
        if (dataReserva <= hoje) {
            this.showToast('A data deve ser no futuro!', 'error');
            return;
        }

        
        if (this.checkConflict(data, horario, equipamento, id)) {
            this.showToast('Este equipamento já está reservado para este horário!', 'error');
            return;
        }

        
        const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
        const index = reservas.findIndex(r => r.id === id);
        
        if (index !== -1) {
            reservas[index] = {
                ...reservas[index],
                data: data,
                horario: horario,
                equipamento: equipamento,
                observacoes: observacoes
            };
            
            localStorage.setItem('rs_reservas', JSON.stringify(reservas));
            this.showToast('Reserva atualizada com sucesso!', 'success');
            this.closeModal();
            this.loadReservas();
        }
    }

    cancelReserva(id) {
        if (confirm('Tem certeza que deseja cancelar esta reserva?')) {
            const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
            const index = reservas.findIndex(r => r.id === id);
            
            if (index !== -1) {
                reservas[index].status = 'cancelada';
                localStorage.setItem('rs_reservas', JSON.stringify(reservas));
                this.showToast('Reserva cancelada com sucesso!', 'success');
                this.loadReservas();
            }
        }
    }

    deleteReserva(id) {
        if (confirm('Tem certeza que deseja excluir esta reserva? Esta ação não pode ser desfeita.')) {
            const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
            const filtered = reservas.filter(r => r.id !== id);
            localStorage.setItem('rs_reservas', JSON.stringify(filtered));
            this.showToast('Reserva excluída com sucesso!', 'success');
            this.loadReservas();
        }
    }

    // Disponibilidade
    consultarDisponibilidade() {
        const data = document.getElementById('consultaData').value;
        const equipamentoFiltro = document.getElementById('consultaEquipamento').value;

        if (!data) {
            this.showToast('Selecione uma data para consultar!', 'warning');
            return;
        }

        const equipamentos = [
            'Datashow Sala 101',
            'Datashow Sala 102', 
            'Datashow Sala 103',
            'Datashow Auditório',
            'Datashow Laboratório',
            'Datashow Móvel 01',
            'Datashow Móvel 02'
        ];

        const horarios = [
            '07:00-08:40',
            '08:50-10:30',
            '10:40-12:20',
            '13:30-15:10',
            '15:20-17:00',
            '19:00-20:40',
            '20:50-22:30'
        ];

        const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
        const reservasData = reservas.filter(r => r.data === data && r.status === 'ativa');

        const equipamentosExibir = equipamentoFiltro ? [equipamentoFiltro] : equipamentos;
        
        const grid = document.getElementById('availabilityGrid');
        grid.innerHTML = equipamentosExibir.map(equipamento => {
            const slotsHtml = horarios.map(horario => {
                const isOccupied = reservasData.some(r => r.equipamento === equipamento && r.horario === horario);
                const slotClass = isOccupied ? 'occupied' : 'available';
                const slotText = isOccupied ? 'Ocupado' : 'Disponível';
                
                return `<div class="time-slot ${slotClass}">${horario}<br><small>${slotText}</small></div>`;
            }).join('');

            return `
                <div class="availability-equipment">
                    <div class="equipment-header">${equipamento}</div>
                    <div class="time-slots">${slotsHtml}</div>
                </div>
            `;
        }).join('');
    }

    // Usuários
    loadUsuarios() {
        const users = JSON.parse(localStorage.getItem('rs_users') || '[]');
        this.renderUsuariosTable(users);
    }

    renderUsuariosTable(users) {
        const tbody = document.getElementById('usuariosTableBody');
        
        tbody.innerHTML = users.map(user => {
            const canEdit = this.currentUser.papel === 'admin' || (this.currentUser.papel === 'coordenacao' && user.papel === 'professor');
            const canDelete = this.currentUser.papel === 'admin' && user.id !== this.currentUser.id;
            
            return `
                <tr>
                    <td>${user.nome}</td>
                    <td>${user.email}</td>
                    <td>${this.formatRole(user.papel)}</td>
                    <td>
                        <div class="action-buttons">
                            ${canEdit ? `<button class="btn btn-secondary btn-small" onclick="reservaSystem.editUser('${user.id}')">Editar</button>` : ''}
                            ${canDelete ? `<button class="btn btn-danger btn-small" onclick="reservaSystem.deleteUser('${user.id}')">Excluir</button>` : ''}
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    formatRole(role) {
        const roleMap = {
            'admin': 'Administrador',
            'coordenacao': 'Coordenação',
            'professor': 'Professor'
        };
        return roleMap[role] || role;
    }

    filterUsuarios(searchTerm) {
        const users = JSON.parse(localStorage.getItem('rs_users') || '[]');
        
        if (!searchTerm) {
            this.renderUsuariosTable(users);
            return;
        }

        const filtered = users.filter(user => {
            const searchFields = [user.nome, user.email, this.formatRole(user.papel)].join(' ').toLowerCase();
            return searchFields.includes(searchTerm.toLowerCase());
        });

        this.renderUsuariosTable(filtered);
    }

    openUserModal(userId = null) {
        const modal = document.getElementById('userModal');
        const title = document.getElementById('userModalTitle');
        const form = document.getElementById('userForm');
        
        if (userId) {
            
            const users = JSON.parse(localStorage.getItem('rs_users') || '[]');
            const user = users.find(u => u.id === userId);
            
            if (user) {
                title.textContent = 'Editar Usuário';
                document.getElementById('editUserId').value = user.id;
                document.getElementById('userFormName').value = user.nome;
                document.getElementById('userFormEmail').value = user.email;
                document.getElementById('userFormPassword').value = user.senha;
                document.getElementById('userFormRole').value = user.papel;
                
              
                if (this.currentUser.papel === 'coordenacao') {
                    document.getElementById('userFormRole').disabled = true;
                }
            }
        } else {
            
            title.textContent = 'Novo Usuário';
            form.reset();
            document.getElementById('editUserId').value = '';
            
            
            if (this.currentUser.papel === 'coordenacao') {
                document.getElementById('userFormRole').value = 'professor';
                document.getElementById('userFormRole').disabled = true;
            } else {
                document.getElementById('userFormRole').disabled = false;
            }
        }
        
        this.openModal('userModal');
    }

    handleUserSave() {
        const formData = new FormData(document.getElementById('userForm'));
        const userId = document.getElementById('editUserId').value;
        const nome = formData.get('nome');
        const email = formData.get('email');
        const senha = formData.get('senha');
        const papel = formData.get('papel');

        
        if (!this.validateEmail(email)) {
            this.showToast('Email inválido!', 'error');
            return;
        }

        if (senha.length < 6) {
            this.showToast('Senha deve ter pelo menos 6 caracteres!', 'error');
            return;
        }

        const users = JSON.parse(localStorage.getItem('rs_users') || '[]');
        
        
        const emailExists = users.some(u => u.email === email && u.id !== userId);
        if (emailExists) {
            this.showToast('Este email já está em uso!', 'error');
            return;
        }

        if (userId) {
            
            const index = users.findIndex(u => u.id === userId);
            if (index !== -1) {
                users[index] = { ...users[index], nome, email, senha, papel };
                this.showToast('Usuário atualizado com sucesso!', 'success');
            }
        } else {
          
            const newUser = {
                id: Date.now().toString(),
                nome,
                email,
                senha,
                papel
            };
            users.push(newUser);
            this.showToast('Usuário criado com sucesso!', 'success');
        }

        localStorage.setItem('rs_users', JSON.stringify(users));
        this.closeModal();
        this.loadUsuarios();
    }

    editUser(id) {
        this.openUserModal(id);
    }

    deleteUser(id) {
        if (confirm('Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.')) {
            const users = JSON.parse(localStorage.getItem('rs_users') || '[]');
            const filtered = users.filter(u => u.id !== id);
            localStorage.setItem('rs_users', JSON.stringify(filtered));
            this.showToast('Usuário excluído com sucesso!', 'success');
            this.loadUsuarios();
        }
    }

    
    exportReservasCSV() {
        const reservas = JSON.parse(localStorage.getItem('rs_reservas') || '[]');
        const users = JSON.parse(localStorage.getItem('rs_users') || '[]');

        let dataToExport = reservas;
        if (this.currentUser.papel !== 'admin') {
            dataToExport = reservas.filter(r => r.professorId === this.currentUser.id);
        }

        const csvContent = [
            ['Professor', 'Data', 'Horário', 'Equipamento', 'Status', 'Observações'].join(','),
            ...dataToExport.map(reserva => {
                const professor = users.find(u => u.id === reserva.professorId);
                const dataFormatada = new Date(reserva.data).toLocaleDateString('pt-BR');
                return [
                    professor?.nome || 'Professor',
                    dataFormatada,
                    reserva.horario,
                    reserva.equipamento,
                    this.formatStatus(reserva.status),
                    reserva.observacoes || ''
                ].join(',');
            })
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `reservas_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        
        this.showToast('Arquivo CSV exportado com sucesso!', 'success');
    }

    
    openModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }

    closeModal() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
    }

    
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}


const reservaSystem = new ReservaSystem();