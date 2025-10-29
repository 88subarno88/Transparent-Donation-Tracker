// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract TransparentDonation {
    address public owner;

    struct Donation {
        address donor;
        uint amount;
        uint timestamp;
    }
    
    struct Expense {
        uint amount;
        string purpose;
        uint timestamp;
        string proofHash; // NEW: IPFS hash or proof URL
    }

    Donation[] public donations;
    Expense[] public expenses;
    mapping(address => uint) public totalDonated;

    event DonationReceived(address indexed donor, uint amount, uint timestamp);
    event ExpenseLogged(uint amount, string purpose, uint timestamp, string proofHash); // Updated event

    constructor() {
        owner = msg.sender;
    }

    function donate() external payable {
        require(msg.value > 0, "Must send ETH");
        donations.push(Donation(msg.sender, msg.value, block.timestamp));
        totalDonated[msg.sender] += msg.value;
        emit DonationReceived(msg.sender, msg.value, block.timestamp);
    }

    // UPDATED: Now requires proof hash
    function logExpense(uint _amount, string memory _purpose, string memory _proofHash) external {
        require(msg.sender == owner, "Only the owner can log expenses");
        require(_amount <= address(this).balance, "Insufficient funds in contract");
        require(bytes(_proofHash).length > 0, "Proof hash required"); // NEW: Validation

        payable(owner).transfer(_amount); 
        expenses.push(Expense(_amount, _purpose, block.timestamp, _proofHash));
        emit ExpenseLogged(_amount, _purpose, block.timestamp, _proofHash);
    }

    function getAllDonations() external view returns (Donation[] memory) {
        return donations;
    }
    
    function getAllExpenses() external view returns (Expense[] memory) {
        return expenses;
    }

    function getContractBalance() public view returns (uint) {
        return address(this).balance;
    }
}