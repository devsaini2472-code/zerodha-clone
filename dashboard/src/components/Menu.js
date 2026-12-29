import React, {useState, useEffect, useRef}from "react";

import { Link, useNavigate } from "react-router-dom";

const Menu = () => {
  const [selectedMenu, setSelectedMenu] = useState(0);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const profileRef = useRef(null);
  useEffect(() =>{
    const handleClickOutside = (event) => {
      if(profileRef.current && !profileRef.current.contains(event.target)){
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () =>{
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const navigate = useNavigate();

  const handleMenuClick = (index) => {
    setSelectedMenu(index);
  };

   const handleProfileClick = (index) => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const handleLogout = async() =>{
    try{
      const response = await fetch("http://localhost:3002/logout", {
        method: "POST",
        credentials: "include"
      });
      if(response.ok){
        navigate("/login");
      }
    }
    catch(error){
      console.log("Logout error:", error);
    }
  };

  const menuClass = "menu";
  const activeMenuClass = "menu selected";
  return (
    <div className="menu-container">
      <img src="logo.png" style={{width:"50px"}} />
      <div className="menus">
        <ul>
          <li>
            <Link style={{textDecoration: "none"}} to="/" onClick={() => handleMenuClick(0)}>
              <p className={selectedMenu===0 ? activeMenuClass : menuClass}>
                Dashboard
              </p>
            </Link>
          </li>
          <li>
           <Link style={{textDecoration: "none"}} to="/orders" onClick={() => handleMenuClick(1)}>
              <p className={selectedMenu===1 ? activeMenuClass : menuClass}>
                Orders
              </p>
            </Link>
          </li>
          <li>
           <Link style={{textDecoration: "none"}} to="/holdings" onClick={() => handleMenuClick(2)}>
              <p className={selectedMenu===2 ? activeMenuClass : menuClass}>
                Holdings
              </p>
            </Link>
          </li>
          <li>
           <Link style={{textDecoration: "none"}} to="/positions" onClick={() => handleMenuClick(3)}>
              <p className={selectedMenu===3 ? activeMenuClass : menuClass}>
                Positions
              </p>
            </Link>
          </li>
          <li>
           <Link style={{textDecoration: "none"}} to="/funds" onClick={() => handleMenuClick(4)}>
              <p className={selectedMenu===4 ? activeMenuClass : menuClass}>
                Funds
              </p>
            </Link>
          </li>
          <li>
            <Link style={{textDecoration: "none"}} to="/apps" onClick={() => handleMenuClick(5)}>
              <p className={selectedMenu===5 ? activeMenuClass : menuClass}>
                Apps
              </p>
            </Link>
          </li>
        </ul>
        <hr />
      <div className="profile-section" ref={profileRef}>  
        <div className="profile" onClick={handleProfileClick}>
          <div className="avatar">ZU</div>
          <p className="username">USERID</p>
        </div>
        {isProfileDropdownOpen && (
          <div className="profile-dropdown">
            <button onClick={handleLogout}>Logout</button>
          </div>
        )}
      </div>   
      </div>
    </div>
  );
};

export default Menu;
