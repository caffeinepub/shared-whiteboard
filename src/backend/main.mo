import Time "mo:core/Time";
import List "mo:core/List";
import Int "mo:core/Int";
import Array "mo:core/Array";
import Order "mo:core/Order";

actor {
  type Message = {
    content : Text;
    timestamp : Time.Time;
  };

  module Message {
    public func compare(message1 : Message, message2 : Message) : Order.Order {
      Int.compare(message2.timestamp, message1.timestamp);
    };
  };

  let messages = List.empty<Message>();

  public shared ({ caller }) func postMessage(content : Text) : async () {
    let message : Message = {
      content;
      timestamp = Time.now();
    };
    messages.add(message);
  };

  public query ({ caller }) func getAllMessages() : async [Message] {
    messages.toArray().sort();
  };

  public shared ({ caller }) func clearMessages() : async () {
    messages.clear();
  };
};
