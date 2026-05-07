import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-notification-detail',
  templateUrl: './notification-detail.component.html',
  styleUrls: ['./notification-detail.component.scss'],
})
export class NotificationDetailComponent implements OnInit {

  @Input()
  data: any;

  constructor() { }

  ngOnInit() { 
    this.data = {
      imgSrc: '../../assets/images/business-boy-2.jpeg',
      name: 'John Doe',
      time: '10 minutes ago',
      title: 'Connection Request',
      description: 'John Doe has sent you a connection request. You can now view his profile and accept or ignore the request.',
      likeCount: 5,
      comments: 2,
      liked:false,
      commentsList: [
        { name: 'Jane Smith', text: 'Congrats!', avatar: '../../assets/images/business-women-1.jpeg' },
        { name: 'Mike Johnson', text: 'Good luck!', avatar: '../../assets/images/business-women-2.png' }
      ]
    }
  }

  toggleLike(data: any) {
    // Toggle the 'liked' state
    data.liked = !data.liked;

    // Adjust the like count based on the current liked state
    if (data.liked) {
      data.likeCount++;
    } else {
      data.likeCount--;
    }
  }

}
