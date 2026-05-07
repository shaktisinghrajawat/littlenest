import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { CommanPaginationModel, CreatePost, POST_DTO } from '../paginationsModel/comman.model';

export interface PaginatedResponse<T> {
  content: T[];           // List of items on the current page
  totalElements: number;  // Total number of items
  totalPages: number;     // Total number of pages
  size: number;           // Size of the page
  number: number;         // Current page number (0-based)
}


@Injectable({
  providedIn: 'root'
})
export class PostfeedService {

  private BASE_URL = environment.BASE_URL;
  constructor(private http: HttpClient) { }


  postAdd(createPost: CreatePost) {
    return this.http.post<CreatePost>(`${this.BASE_URL}/post/postAdd`, createPost);
  }

  addNewPost(post: POST_DTO, imageFile: File) {
    const formData = new FormData();

    // Add the stringified childRecord to the FormData
    formData.append('post', JSON.stringify(post));

    // Add the image file to the FormData
    if (imageFile) {
      formData.append('imageFile', imageFile);
    }
    return this.http.post<CreatePost>(`${this.BASE_URL}/post/addNewPost`, formData);
  }

  getAllPosts(paginationModel: CommanPaginationModel, orgId: string) {
    return this.http.post<PaginatedResponse<CreatePost>>(`${this.BASE_URL}/post/getAllPosts?orgId=${orgId}`, paginationModel);
  }

  getAllPostByPersonIdAndOrgId(personId: string, orgId: string, paginationModel: CommanPaginationModel) {
    return this.http.post<PaginatedResponse<CreatePost>>(`${this.BASE_URL}/post/getAllPostById/${personId}/${orgId}`, paginationModel)
  }

  DeletePost(postId: string, orgId: string) {
    return this.http.delete(`${this.BASE_URL}/post/DeletePost?postId=${postId}&orgId=${orgId}`)
  }

}
