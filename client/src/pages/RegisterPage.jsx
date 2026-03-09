import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError } from '../features/authSlice';
import { HiViewBoards, HiUser, HiMail, HiLockClosed } from 'react-icons/hi';
import toast from 'react-hot-toast';

const RegisterPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error } = useSelector((state) => state.auth);
    const [form, setForm] = useState({ name: '', email: '', password: '' });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        if (error) dispatch(clearError());
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const result = await dispatch(registerUser(form));
        if (registerUser.fulfilled.match(result)) {
            toast.success('Account created! Welcome to ProjectFlow');
            navigate('/dashboard');
        } else {
            toast.error(result.payload || 'Registration failed');
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <div className="auth-logo-icon">
                        <HiViewBoards />
                    </div>
                    <h1>ProjectFlow</h1>
                </div>

                <div className="auth-form-card">
                    <h2 className="auth-title">Create your account</h2>
                    <p className="auth-subtitle">Get started with project management</p>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="label" htmlFor="name">Full Name</label>
                            <div style={{ position: 'relative' }}>
                                <HiUser
                                    style={{
                                        position: 'absolute', left: '12px', top: '50%',
                                        transform: 'translateY(-50%)', color: 'var(--color-text-muted)',
                                    }}
                                />
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    className="input-field"
                                    placeholder="John Doe"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    minLength={2}
                                    style={{ paddingLeft: '36px' }}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="label" htmlFor="email">Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <HiMail
                                    style={{
                                        position: 'absolute', left: '12px', top: '50%',
                                        transform: 'translateY(-50%)', color: 'var(--color-text-muted)',
                                    }}
                                />
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    className="input-field"
                                    placeholder="you@example.com"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                    style={{ paddingLeft: '36px' }}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="label" htmlFor="password">Password</label>
                            <div style={{ position: 'relative' }}>
                                <HiLockClosed
                                    style={{
                                        position: 'absolute', left: '12px', top: '50%',
                                        transform: 'translateY(-50%)', color: 'var(--color-text-muted)',
                                    }}
                                />
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    className="input-field"
                                    placeholder="Min 8 characters"
                                    value={form.password}
                                    onChange={handleChange}
                                    required
                                    minLength={8}
                                    style={{ paddingLeft: '36px' }}
                                />
                            </div>
                        </div>

                        {error && <p className="form-error" style={{ marginBottom: 'var(--space-4)' }}>{error}</p>}

                        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                            {loading ? <span className="spinner" /> : 'Create Account'}
                        </button>
                    </form>

                    <div className="auth-footer">
                        Already have an account?{' '}
                        <Link to="/login">Sign in</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
