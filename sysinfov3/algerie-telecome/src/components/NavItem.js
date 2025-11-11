import React, { useState } from 'react';  

import Dropdown from './Dropdown';  

const NavItem = ({ title }) => {  
  const [isOpen, setIsOpen] = useState(false);  

  const handleMouseEnter = () => {  
    setIsOpen(true);  
  };  

  const handleMouseLeave = () => {  
    setIsOpen(false);  
  };  

  return (  
    <div   
      className="nav-item"   
      onMouseEnter={handleMouseEnter}   
      onMouseLeave={handleMouseLeave}  
    >  
      {title}  
      {isOpen && <Dropdown title={title} />}  
    </div>  
  );  
};  

export default NavItem;