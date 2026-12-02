package com.TheDevelopers.Egg_Cell_Development.config;

import com.TheDevelopers.Egg_Cell_Development.usuarios.filter.JwtValidationFilter;
import com.TheDevelopers.Egg_Cell_Development.usuarios.repository.UserRepository;
import com.TheDevelopers.Egg_Cell_Development.usuarios.service.JwtService;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class FilterConfig {

    @Bean
    public FilterRegistrationBean<JwtValidationFilter> jwtFilterRegistration(
            JwtService jwtService,
            UserRepository userRepository
    ) {
        FilterRegistrationBean<JwtValidationFilter> registration = new FilterRegistrationBean<>();
        registration.setFilter(new JwtValidationFilter(jwtService, userRepository));
        registration.addUrlPatterns("/*");
        registration.setOrder(1);
        return registration;
    }
}
