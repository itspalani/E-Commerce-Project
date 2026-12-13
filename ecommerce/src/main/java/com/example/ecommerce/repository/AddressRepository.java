package com.example.ecommerce.repository;

import com.example.ecommerce.model.Address;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AddressRepository
        extends JpaRepository<Address, Long> {

    List<Address> findByUser_EmailOrderByCreatedAtDesc(
            String email);

    Optional<Address> findByAddressIdAndUser_Email(
            Long addressId, String email);
}