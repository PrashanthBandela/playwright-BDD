@account
Feature: Account lifecycle
  Background:
    Given a visitor opens Automation Exercise

  @tc01
  Scenario: TC01 Register user
    When the visitor registers a disposable account
    Then the visitor is logged in
    And the visitor can delete the account

  @tc02
  Scenario: TC02 Login with correct credentials
    Given the visitor registers a disposable account
    And the visitor logs out
    When the visitor logs in with the registered credentials
    Then the visitor is logged in
    And the visitor can delete the account

  @tc03
  Scenario: TC03 Login with incorrect credentials
    Then an invalid login is rejected

  @tc04
  Scenario: TC04 Logout user
    Given the visitor registers a disposable account
    Then the visitor can log out to the login page

  @tc05
  Scenario: TC05 Register with existing email
    Given the visitor registers a disposable account
    And the visitor logs out
    Then signup with the same email is rejected
