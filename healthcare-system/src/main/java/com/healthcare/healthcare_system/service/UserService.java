package com.healthcare.healthcare_system.service;

import com.healthcare.healthcare_system.entity.User;

public interface UserService {

    User addUser(User user);

    User validateUser(String username, String password);
    
    User removeUser(User user);
}