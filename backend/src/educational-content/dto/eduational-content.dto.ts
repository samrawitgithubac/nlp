import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsUUID,
    IsArray,
    ValidateNested,
    ArrayNotEmpty,
    IsIn,
    IsInt,
    Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


export class EduSubCategoryDto {
    // @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000', description: 'Unique identifier for the subcategory' })
    @IsUUID()
    @IsOptional()
    id: string;

    @ApiProperty({ example: 'Subcategory 1', description: 'Name of the subcategory' })
    @IsString()
    @IsNotEmpty()
    name: string;
}

export class EduMainCatagoryDto {

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: 'Main Catagory 1', description: 'Name of the main category' })
    name: string;

    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => EduSubCategoryDto)
    @ApiPropertyOptional({
        type: [EduSubCategoryDto],
        example: [
            {
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'Subcategory 1',
            },
            {
                id: '123e4567-e89b-12d3-a456-426614174001',
                name: 'Subcategory 2',
            },
        ],
        description: 'List of subcategories under the main category',
    })
    subCategories?: EduSubCategoryDto[];
}

export class ParagraphDto {

    // @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000', description: 'Unique identifier for the paragraph' })
    @IsUUID()
    @IsOptional()
    id: string;

    @ApiProperty({ example: 'This is a sample paragraph text.', description: 'Text content of the paragraph' })
    @IsString()
    @IsNotEmpty()
    text: string;

    @ApiPropertyOptional({ example: 1, description: 'Order of the paragraph in the content', required: false })
    @IsOptional()
    @IsInt()
    @Min(0)
    order?: number;

    
}

export class EduSubTopicDto {
    // // @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000', description: 'Unique identifier for the subtopic' })
    // @IsOptional()
    // @IsUUID()
    // id: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: 'Subtopic Title', description: 'Title of the subtopic' })
    title: string;

    @ApiPropertyOptional({ example: 1, description: 'Order of the Sub topic in the content', required: false })
    @IsOptional()
    @IsInt()
    @Min(0)
    order?: number;

    // @ApiPropertyOptional({
    //     type: [EduSubTopicDto],
    //     description: 'List of child subtopics',
    //     example: [
    //         {
    //             title: 'Child Subtopic 1',
    //             order: 1,
    //             paragraphs: [
    //                 {
    //                     text: 'This is the first paragraph of child subtopic 1.',
    //                     order: 1
    //                 },
    //                 {
    //                     text: 'This is the second paragraph of child subtopic 1.',  
    //                     order: 2
    //                 },
    //             ],
    //         },
    //         {
    //             title: 'Child Subtopic 2',
    //             order: 2,
    //             paragraphs: [
    //                 {
    //                     text: 'This is the first paragraph of child subtopic 2.',
    //                     order: 1
    //                 },
    //                 {
    //                     text: 'This is the second paragraph of child subtopic 2.',
    //                     order: 2
    //                 },
    //             ],
    //         },
    //     ],
    // })
    // @IsArray()
    // @IsOptional()
    // @ValidateNested({ each: true })
    // @Type(() => EduSubTopicDto)
    // children?: EduSubTopicDto[];

    @ApiPropertyOptional({
        type: [ParagraphDto],
        description: 'List of paragraphs in the subtopic',
        example: [
            {
                id: '123e4567-e89b-12d3-a456-426614174000',
                text: 'This is the first paragraph of the subtopic.',
                order: 1,
            },
            {
                id: '123e4567-e89b-12d3-a456-426614174001',
                text: 'This is the second paragraph of the subtopic.',
                order: 2,
            },
        ],
    })
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => ParagraphDto)
    paragraphs: ParagraphDto[];
}

export class CreateEducationalContentDto {

    @ApiProperty({ example: 'Educational Content Title', description: 'Title of the educational content' })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiPropertyOptional({ example: 'This is a description of the educational content.', description: 'Description of the educational content' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000', description: 'Unique identifier for the educational subcategory' })
    @IsNotEmpty()
    @IsUUID()
    eduSubCategoryId: string;

    @ApiProperty({ example: 'english', description: 'Language of the educational content'})
    @IsString()
    @IsNotEmpty()
    language: string;

    @ApiPropertyOptional({
        type: [ParagraphDto],
        description: 'List of paragraphs in the educational content',
        example: [
            {
                text: 'This is the first paragraph of the educational content.',
                order: 1,
            },
            {
                text: 'This is the second paragraph of the educational content.',
                order: 2,
            }
        ],
    })
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => ParagraphDto)
    paragraphs: ParagraphDto[];

    // @ApiPropertyOptional({
    //     type: [EduSubTopicDto],
    //     description: 'List of subtopics in the educational content',
    //     example: [
    //         {
    //             title: 'Subtopic 1',
    //             order: 1,
    //             paragraphs: [
    //                 {
    //                     text: 'This is the first paragraph of subtopic 1.',
    //                     order: 1
    //                 },
    //                 {
    //                     text: 'This is the second paragraph of subtopic 1.',
    //                     order: 2
    //                 },
    //             ],
    //         },
    //         {
    //             title: 'Subtopic 2',
    //             order: 2,
    //             children: [
    //                 {
    //                     title: 'Child Subtopic 1',
    //                     order: 1,
    //                     paragraphs: [
    //                         {
    //                             text: 'This is the first paragraph of child subtopic 1.',
    //                             order: 1    
    //                         },
    //                         {
    //                             text: 'This is the second paragraph of child subtopic 1.',
    //                             order: 2
    //                         },
    //                     ],
    //                 },
    //                 {   
    //                     title: 'Child Subtopic 2',
    //                     order: 2,
    //                     paragraphs: [   
    //                         {
    //                             text: 'This is the first paragraph of child subtopic 2.',
    //                             order: 1
    //                         },
    //                         {
    //                             text: 'This is the second paragraph of child subtopic 2.',
    //                             order: 2
    //                         },
    //                     ],
    //                 },
    //             ],
    //             paragraphs: [
    //                 {
    //                     text: 'This is the first paragraph of subtopic 2.',
    //                     order: 1
    //                 },
    //                 {
    //                     text: 'This is the second paragraph of subtopic 2.',
    //                     order: 2
    //                 },
    //             ],
    //         },
    //     ],
    // })
    // @IsArray()
    // @IsOptional()
    // @ValidateNested({ each: true })
    // @Type(() => EduSubTopicDto)
    // eduSubTopics: EduSubTopicDto[];
}
export class UpdateEducationalContentDto {

    @ApiPropertyOptional({ example: 'Updated Educational content', description: 'title for the educational content' })
    @IsOptional()
    @IsString()
    title?: string;

    @ApiPropertyOptional({ example: 'This is an updated description of the educational content.', description: 'Description of the educational content' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000', description: 'Unique identifier for the educational subcategory' })
    @IsOptional()
    @IsUUID()
    eduSubCategoryId: string;

    @ApiPropertyOptional({ example: 'english', description: 'Language of the educational content'})
    @IsString()
    @IsOptional()
    language: string;

    @ApiPropertyOptional({
        type: [ParagraphDto],
        description: 'List of paragraphs in the educational content',
        example: [
            {
                id: '123e4567-e89b-12d3-a456-426614174000',
                text: 'This is the first paragraph of the educational content.',
                order: 1,
            },
            {
                id: '123e4567-e89b-12d3-a456-426614174001',
                text: 'This is the second paragraph of the educational content.',
                order: 2,
            },
        ],
    })
    @IsArray()
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => ParagraphDto)
    paragraphs: ParagraphDto[];

    // @ApiPropertyOptional({
    //     type: [EduSubTopicDto],
    //     description: 'List of subtopics in the educational content',
    //     example: [
    //         {
    //             title: 'Subtopic 1',
    //             order: 1,
    //             children: [
    //                 {
    //                     id: '123e4567-e89b-12d3-a456-426614174002',
    //                     title: 'Child Subtopic 1',
    //                     order: 1,
    //                     paragraphs: [
    //                         {
    //                             id: '123e4567-e89b-12d3-a456-426614174000',
    //                             text: 'This is the first paragraph of child subtopic 1.',
    //                             order: 1
    //                         },
    //                         {
    //                             id: '123e4567-e89b-12d3-a456-426614174001',
    //                             text: 'This is the second paragraph of child subtopic 1.',
    //                             order: 2
    //                         },
    //                     ],
    //                 },
    //                 {
    //                     title: 'Child Subtopic 2',
    //                     order: 2,
    //                     paragraphs: [
    //                         {
    //                             id: '123e4567-e89b-12d3-a456-426614174002',
    //                             text: 'This is the first paragraph of child subtopic 2.',
    //                             order: 1
    //                         },
    //                         {
    //                             id: '123e4567-e89b-12d3-a456-426614174003',
    //                             text: 'This is the second paragraph of child subtopic 2.',
    //                             order: 2
    //                         },
    //                     ],
    //                 },
    //             ],
    //             paragraphs: [
    //                 {
    //                     id: '123e4567-e89b-12d3-a456-426614174000',
    //                     text: 'This is the first paragraph of subtopic 1.',
    //                     order: 1
    //                 },
    //                 {
    //                     id: '123e4567-e89b-12d3-a456-426614174001',
    //                     text: 'This is the second paragraph of subtopic 1.',
    //                     order: 2
    //                 },
    //             ],
    //         },
    //         {
    //             title: 'Subtopic 2',
    //             order: 2,
    //             paragraphs: [
    //                 {
    //                     id: '123e4567-e89b-12d3-a456-426614174002',
    //                     text: 'This is the first paragraph of subtopic 2.',
    //                     order: 1
    //                 },
    //                 {
    //                     id: '123e4567-e89b-12d3-a456-426614174003',
    //                     text: 'This is the second paragraph of subtopic 2.',
    //                     order: 2
    //                 },
    //             ],
    //         },
    //     ],
    // })
    // @IsArray()
    // @IsOptional()
    // @ValidateNested({ each: true })
    // @Type(() => EduSubTopicDto)
    // eduSubTopics: EduSubTopicDto[];
}

