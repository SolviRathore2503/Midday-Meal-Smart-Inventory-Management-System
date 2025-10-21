package com.school.inventory.controller;

import com.school.inventory.entity.User;
import com.school.inventory.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")  // Allows frontend JS calls
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/login")
    public ResponseEntity<User> login(@RequestBody LoginRequest request) {
        if (request == null || request.getUsername() == null || request.getPassword() == null) {
            return ResponseEntity.badRequest().build();  // 400 for invalid/missing input
        }
        
        User user = userService.login(request.getUsername(), request.getPassword());  // Use authenticate for consistency
        if (user != null) {
            return ResponseEntity.ok(user);  // 200 with user JSON (no password in response for security—add @JsonIgnore in User if needed)
        }
        return ResponseEntity.badRequest().build();  // 400 for invalid credentials
    }

    // Static inner class for login DTO (prevents instantiation issues)
    public static class LoginRequest {
        private String username;
        private String password;

        // Default constructor (required for Jackson deserialization)
        public LoginRequest() {}

        // Getters and Setters
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}