package com.school.inventory.service;

import com.school.inventory.entity.User;
import com.school.inventory.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public User login(String username, String password) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (password != null && password.equals(user.getPassword())) {  // Simple plain-text check (use BCrypt in production)
                return user;
            }
        }
        return null;  // Invalid credentials
    }

    // Optional: Add other methods like registerUser  if needed
}