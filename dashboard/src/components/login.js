import React, {useState} from "react";
import {useNavigate} from "react-router-dom";

function Login() {
  
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    
    const handleLogin = async (e) => {
        e.preventDefault();

        try{
            const response = await fetch("http://localhost:3002/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();
            if(response.ok){
                navigate("/");
            }
            else{
                setMessage(data.message);
            }
        }
        catch(error){
            console.log("Login error:", error);
        }
    };

    return (
        <div>
            <h2>Login to Zerodha</h2>
            <p>{message}</p>

            <form onSubmit={handleLogin}>
                <input type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                />

                <input type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                />

                <button type="submit">Login</button>
            </form>
        </div>
    );
}

export default Login;