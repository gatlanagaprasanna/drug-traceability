// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DrugTraceability {

    struct Drug {
        uint id;
        string name;
        string manufacturer;
        string batchNumber;
        string currentOwner;
        string[] ownershipHistory;
        uint timestamp;
    }

    mapping(uint => Drug) public drugs;
    uint public drugCount;

    event DrugAdded(uint id, string name, string manufacturer);
    event OwnershipTransferred(uint id, string newOwner);

    function addDrug(
    string memory _name,
    string memory _manufacturer,
    string memory _batchNumber,
    string memory _owner
) public {

    drugCount++;

    Drug storage d = drugs[drugCount];
    d.id = drugCount;
    d.name = _name;
    d.manufacturer = _batchNumber;
    d.currentOwner = _owner;
    d. timestamp = block.timestamp;

    
     d.ownershipHistory.push(_owner);

    emit DrugAdded(drugCount, _name, _manufacturer);
}

    function getDrug(uint _id) public view returns (Drug memory) {
        require(_id > 0 && _id <= drugCount, "Drug does not exist");
        return drugs[_id];
    }
    function transferDrug(uint _id, string memory _newOwner) public {
    require(_id > 0 && _id <= drugCount, "Drug does not exist");

    drugs[_id].currentOwner = _newOwner;

     drugs[_id].ownershipHistory.push(_newOwner);
    emit OwnershipTransferred(_id, _newOwner);
}
}