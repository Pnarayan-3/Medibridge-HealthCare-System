package com.healthcare.healthcare_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.healthcare.healthcare_system.entity.User;


public interface UserRepository extends JpaRepository<User, Integer> {
    User findByUsername(String username);

    User findByEmail(String email);

    User findByUsernameOrEmail(String username, String email);

    User findByUsernameAndPassword(String username, String password);

    default User validateUser(String username, String password) {
        return findByUsernameAndPassword(username, password);
    }

    default User addUser(User user) {
        return save(user);
    }

    default User removeUser(User user) {
        if (user == null || user.getId() == null) {
            return null;
        }
        User existing = findById(user.getId()).orElse(null);
        if (existing != null) {
            delete(existing);
        }
        return existing;
    }
}