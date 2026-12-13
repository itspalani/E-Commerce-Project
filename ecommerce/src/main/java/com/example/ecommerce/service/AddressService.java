package com.example.ecommerce.service;

import com.example.ecommerce.dto.AddressRequest;
import com.example.ecommerce.dto.AddressResponse;
import com.example.ecommerce.model.Address;
import com.example.ecommerce.model.Role;
import com.example.ecommerce.model.User;
import com.example.ecommerce.repository.AddressRepository;
import com.example.ecommerce.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressService(
            AddressRepository addressRepository,
            UserRepository userRepository) {

        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    // Get Customer
    private User getCustomer(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        if (user.getRole() != Role.CUSTOMER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only customers can manage addresses");
        }

        return user;
    }

    // Add New Address
    @Transactional
    public AddressResponse addAddress(
            String email, AddressRequest request) {

        User user = getCustomer(email);

        List<Address> existingAddresses =
                addressRepository.findByUser_EmailOrderByCreatedAtDesc(
                        email);

        Address address = new Address();

        address.setUser(user);
        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setAddressLine(request.getAddressLine());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setPostalCode(request.getPostalCode());
        address.setCountry(request.getCountry());

        boolean makeDefault = existingAddresses.isEmpty()
                || Boolean.TRUE.equals(request.getDefaultAddress());

        if (makeDefault) {
            removeOtherDefaultAddresses(existingAddresses);
        }

        address.setDefaultAddress(makeDefault);

        return convertToResponse(addressRepository.save(address));
    }

    // Get All Customer Addresses
    @Transactional(readOnly = true)
    public List<AddressResponse> getMyAddresses(String email) {

        getCustomer(email);

        return addressRepository
                .findByUser_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get Address By ID
    @Transactional(readOnly = true)
    public AddressResponse getAddressById(
            String email, Long addressId) {

        getCustomer(email);

        Address address = findCustomerAddress(email, addressId);

        return convertToResponse(address);
    }

    // Update Address
    @Transactional
    public AddressResponse updateAddress(
            String email,
            Long addressId,
            AddressRequest request) {

        getCustomer(email);

        Address address = findCustomerAddress(email, addressId);

        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setAddressLine(request.getAddressLine());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setPostalCode(request.getPostalCode());
        address.setCountry(request.getCountry());

        if (Boolean.TRUE.equals(request.getDefaultAddress())) {

            List<Address> addresses =
                    addressRepository
                            .findByUser_EmailOrderByCreatedAtDesc(email);

            removeOtherDefaultAddresses(addresses);

            address.setDefaultAddress(true);

        } else if (Boolean.FALSE.equals(request.getDefaultAddress())) {

            address.setDefaultAddress(false);
        }

        return convertToResponse(addressRepository.save(address));
    }

    // Set Default Address
    @Transactional
    public AddressResponse setDefaultAddress(
            String email, Long addressId) {

        getCustomer(email);

        Address selectedAddress =
                findCustomerAddress(email, addressId);

        List<Address> addresses =
                addressRepository
                        .findByUser_EmailOrderByCreatedAtDesc(email);

        for (Address address : addresses) {

            address.setDefaultAddress(
                    address.getAddressId().equals(addressId));
        }

        addressRepository.saveAll(addresses);

        return convertToResponse(selectedAddress);
    }

    // Delete Address
    @Transactional
    public String deleteAddress(String email, Long addressId) {

        getCustomer(email);

        Address address = findCustomerAddress(email, addressId);

        boolean wasDefault = address.isDefaultAddress();

        addressRepository.delete(address);

        // Select another address as default if available
        if (wasDefault) {

            List<Address> remainingAddresses =
                    addressRepository
                            .findByUser_EmailOrderByCreatedAtDesc(email);

            if (!remainingAddresses.isEmpty()) {

                Address nextAddress = remainingAddresses.get(0);

                nextAddress.setDefaultAddress(true);

                addressRepository.save(nextAddress);
            }
        }

        return "Address deleted successfully";
    }

    // Find Address Belonging To Logged-in Customer
    private Address findCustomerAddress(
            String email, Long addressId) {

        return addressRepository
                .findByAddressIdAndUser_Email(addressId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Address not found"));
    }

    // Remove Default Status From Other Addresses
    private void removeOtherDefaultAddresses(
            List<Address> addresses) {

        for (Address address : addresses) {
            address.setDefaultAddress(false);
        }

        addressRepository.saveAll(addresses);
    }

    // Convert Entity To DTO
    private AddressResponse convertToResponse(Address address) {

        return new AddressResponse(
                address.getAddressId(),
                address.getUser().getUserId(),
                address.getFullName(),
                address.getPhone(),
                address.getAddressLine(),
                address.getCity(),
                address.getState(),
                address.getPostalCode(),
                address.getCountry(),
                address.isDefaultAddress(),
                address.getCreatedAt()
        );
    }
}