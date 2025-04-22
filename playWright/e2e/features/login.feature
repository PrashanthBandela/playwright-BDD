Feature: Login Functionality

  Scenario: Login Functionality

    Given User navigates to the application
    When I enter the username as "Enter email "
    When I enter the password as "Enter password"
    When I click on login button
    Then User should logged in successfully
    Then Logout from the application