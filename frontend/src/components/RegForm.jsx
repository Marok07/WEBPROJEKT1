import api from '../api/axiosInstance'
import { useState } from 'react';

export default function RegForm() {
    const [formdata, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        name: '',
        phone: ''
    });
    const [profileImage, setProfileImage] = useState(null);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formdata, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formdata.password !== formdata.confirmPassword) {
            setError('A jelszavak nem egyeznek meg');
            setMessage(null);
            return;
        }

        const registrationData = new FormData();
        registrationData.append('email', formdata.email);
        registrationData.append('password', formdata.password);
        registrationData.append('name', formdata.name);
        registrationData.append('phone', formdata.phone);
        if (profileImage) {
            registrationData.append('profilkep', profileImage);
        }

        try {
            const response = await api.post('/users/register', registrationData);
            console.log('Registration successful:', response.data);
            setMessage('Sikeres regisztráció');
            setError(null);
        } catch (error) {
            console.error('Registration failed:', error.response?.data || error.message);
            const responseError = error.response?.data?.error;
            setError(responseError || 'Sikertelen regisztráció');
            setMessage(null);
        }
    };

    return (
        <div className="reg-form">
            <h2>Regisztráció</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="email">Email:</label>
                    <input type="email" onChange={handleChange} id="email" name="email" required />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Jelszó:</label>
                    <input type="password" id="password" name="password" required onChange={handleChange} />
                </div>
                <div className="form-group">
                    <label htmlFor="confirmPassword">Jelszó megerősítése:</label>
                    <input type="password" id="confirmPassword" name="confirmPassword" required onChange={handleChange} />
                </div>
                <div className="form-group">
                    <label htmlFor="name">Név:</label>
                    <input type="text" id="name" name="name" required onChange={handleChange} />
                </div>
                <div className="form-group">
                    <label htmlFor="phone">Telefonszám:</label>
                    <input type="tel" id="phone" name="phone" required onChange={handleChange} />
                </div>
                <div className="form-group">
                    <label htmlFor="profilkep">Profilkép:</label>
                    <input
                        type="file"
                        id="profilkep"
                        name="profilkep"
                        accept="image/*"
                        onChange={(e) => setProfileImage(e.target.files?.[0] || null)}
                    />
                </div>
                <button type="submit">Regisztráció</button>
                {error && <p style={{ color: 'red' }}>{error}</p>}
                {message && <p style={{ color: 'green' }}>{message}</p>}
            </form>
        </div>
    );
}