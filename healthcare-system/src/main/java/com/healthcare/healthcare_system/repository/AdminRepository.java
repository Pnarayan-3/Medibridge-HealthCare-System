package com.healthcare.healthcare_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.healthcare_system.entity.User;

public interface AdminRepository extends JpaRepository<User, Integer> {

    User findByUsername(String username);

    default User registerAdmin(String username, String password) {
        User admin = new User();
        admin.setUsername(username);
        admin.setPassword(password);
        admin.setRole(User.Role.ADMIN);
        return save(admin);
    }
}