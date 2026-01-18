const USER_STORAGE_KEY = 'myphamdepUsers';
const CURRENT_USER_KEY = 'myphamdepCurrentUser';

// --- Quản lý dữ liệu người dùng ---
const getUsers = () => {
    const usersString = localStorage.getItem(USER_STORAGE_KEY);
    return usersString ? JSON.parse(usersString) : [];
};

const saveUsers = (users) => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
};

// --- Đăng Ký (Đã cập nhật) ---
const handleRegister = (e) => {
    e.preventDefault();
    const usernameInput = document.getElementById('register-username');
    const emailInput = document.getElementById('register-email'); // Mới
    const passwordInput = document.getElementById('register-password');
    const confirmPasswordInput = document.getElementById('register-confirm-password'); // Mới
    const message = document.getElementById('register-message');
    
    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const confirmPassword = confirmPasswordInput.value.trim();

    if (!username || !email || !password || !confirmPassword) {
        message.textContent = 'Vui lòng điền đầy đủ tất cả các trường.';
        message.style.color = 'red';
        return;
    }
    
    // Kiểm tra xác nhận mật khẩu
    if (password !== confirmPassword) {
        message.textContent = 'Mật khẩu và Xác nhận mật khẩu không trùng khớp.';
        message.style.color = 'red';
        return;
    }
    
    // Kiểm tra định dạng Email cơ bản
    if (!email.includes('@') || !email.includes('.')) {
        message.textContent = 'Địa chỉ Email không hợp lệ.';
        message.style.color = 'red';
        return;
    }

    let users = getUsers();
    
    // Kiểm tra trùng lặp (Username hoặc Email)
    if (users.some(user => user.username === username)) {
        message.textContent = 'Tên người dùng đã tồn tại. Vui lòng chọn tên khác.';
        message.style.color = 'red';
        return;
    }
    
    if (users.some(user => user.email === email)) {
        message.textContent = 'Email này đã được đăng ký. Vui lòng sử dụng Email khác.';
        message.style.color = 'red';
        return;
    }

    // Thêm người dùng mới
    users.push({ username: username, email: email, password: password });
    saveUsers(users);

    message.textContent = 'Đăng ký thành công! Bạn sẽ được chuyển đến trang Đăng nhập.';
    message.style.color = 'green';
    
    // Xóa form và chuyển hướng sau 2 giây
    usernameInput.value = '';
    emailInput.value = '';
    passwordInput.value = '';
    confirmPasswordInput.value = '';
    setTimeout(() => {
        window.location.href = 'dangnhap.html';
    }, 2000);
};

// --- Đăng Nhập (Giữ nguyên) ---
const handleLogin = (e) => {
    e.preventDefault();
    const usernameInput = document.getElementById('login-username');
    const passwordInput = document.getElementById('login-password');
    const message = document.getElementById('login-message');
    
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (!username || !password) {
        message.textContent = 'Vui lòng điền đầy đủ Tên đăng nhập và Mật khẩu.';
        message.style.color = 'red';
        return;
    }

    const users = getUsers