import React, {useState, useEffect} from "react";
import {Navigate} from "react-router-dom";

function ProtectedRoute({children}){

    const [isAuthenticated, setIsAuthenticated] = useState(null);

    useEffect(() =>{
        fetch("http://localhost:3002/me", {
            method: "GET",
            credentials: "include"
        })
        .then((response) =>{
            if(response.ok){
                setIsAuthenticated(true);
            }
            else{
                setIsAuthenticated(false);
            }
        })
        .catch((error) =>{
            console.log("Authentication error:", error);
            setIsAuthenticated(false);
        });

    }, []);

    
        if(isAuthenticated == null){
            return <div>Checking authentication...</div>
        }
        if(isAuthenticated == false){
            return <Navigate to="/login" replace />
        }

        return children;
    
}

export default ProtectedRoute;